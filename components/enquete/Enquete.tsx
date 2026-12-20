"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useConta, entrarComGoogle, loginDisponivel } from "@/lib/nuvem";
import { CONSOLES, PAGARIA, QUER, minhaResposta, salvarResposta, type Resposta } from "@/lib/enquete";
import { evento } from "@/lib/eventos";

const CHAVE = "rotaleonida:enquete";
export const marcarEnquete = (v: string) => {
  try {
    localStorage.setItem(CHAVE, v);
  } catch {}
};

type Passo = 0 | 1 | 2 | 3;

export function Enquete({ compacta = false, aoTerminar }: { compacta?: boolean; aoTerminar?: () => void }) {
  const { usuario } = useConta();
  const router = useRouter();
  const [carregou, setCarregou] = useState(false);
  const [passo, setPasso] = useState<Passo>(0);
  const [resp, setResp] = useState<Resposta | null>(null);
  const [pagaria, setPagaria] = useState<string[]>([]);
  const [outro, setOutro] = useState("");
  const [indo, setIndo] = useState<{ nome: string; link: string } | null>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    if (!usuario) return;
    minhaResposta().then((r) => {
      setResp(r);
      if (r) {
        setPagaria(r.pagaria ?? []);
        setPasso(r.quer ? 3 : r.pagaria?.length ? 2 : r.console ? 1 : 0);
      }
      setCarregou(true);
    });
  }, [usuario]);

  if (!loginDisponivel()) return null;
  if (!usuario)
    return (
      <div className="enq">
        <p>Entre com sua conta para responder. Leva 20 segundos.</p>
        <button type="button" className="btn btn-principal" onClick={() => entrarComGoogle()}>Entrar com o Google</button>
      </div>
    );
  if (!carregou) return <div className="enq"><p className="enq-nota">Carregando…</p></div>;

  const salvar = async (parte: Partial<Resposta>) => {
    const ok = await salvarResposta(usuario.id, parte);
    setErro(!ok);
    if (ok) setResp((r) => ({ ...(r ?? { enquete: "", console: null, pagaria: [], quer: null, outro: null }), ...parte }));
    return ok;
  };

  const escolherConsole = async (id: string) => {
    if (await salvar({ console: id })) {
      evento("enquete_console", { console: id });
      setPasso(1);
    }
  };
  const alternar = (id: string) =>
    setPagaria((l) => (l.includes(id) ? l.filter((x) => x !== id) : id === "nada" ? ["nada"] : [...l.filter((x) => x !== "nada"), id].slice(0, 3)));
  const confirmarPagaria = async () => {
    if (await salvar({ pagaria })) {
      evento("enquete_pagaria", { opcoes: pagaria.join(",") });
      setPasso(2);
    }
  };
  const escolherQuer = async (id: string) => {
    const op = QUER.find((q) => q.id === id)!;
    if (!(await salvar({ quer: id }))) return;
    evento("enquete_quer", { opcao: id, existe: Boolean(op.link) });
    marcarEnquete("feita");
    if (op.link) {
      setIndo({ nome: op.nome, link: op.link });
      setTimeout(() => {
        aoTerminar?.();
        router.push(op.link!);
      }, 1600);
    } else setPasso(3);
  };
  const enviarOutro = async () => {
    const texto = outro.trim().slice(0, 280);
    if (texto && (await salvar({ outro: texto }))) setOutro("");
  };

  if (indo)
    return (
      <div className="enq" aria-live="polite">
        <p className="enq-titulo"><Check size={18} aria-hidden /> Isso já existe no Rota Leonida!</p>
        <p>Levando você para <b>{indo.nome.toLowerCase()}</b>…</p>
      </div>
    );

  return (
    <div className={`enq${compacta ? " enq--compacta" : ""}`}>
      {passo < 3 && <p className="enq-passo">Pergunta {passo + 1} de 3</p>}
      {passo === 0 && (
        <>
          <p className="enq-titulo">Onde você joga?</p>
          <div className="enq-opcoes">
            {CONSOLES.map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={resp?.console === c.id} onClick={() => escolherConsole(c.id)}>{c.nome}</button>
            ))}
          </div>
        </>
      )}
      {passo === 1 && (
        <>
          <p className="enq-titulo">O que faria você pagar o Passe? <small>(até 3)</small></p>
          <div className="enq-opcoes enq-opcoes--lista">
            {PAGARIA.map((o) => (
              <button key={o.id} type="button" className="chip" aria-pressed={pagaria.includes(o.id)} onClick={() => alternar(o.id)}>{o.nome}</button>
            ))}
          </div>
          <button type="button" className="btn btn-principal" disabled={!pagaria.length} onClick={confirmarPagaria}>Continuar</button>
        </>
      )}
      {passo === 2 && (
        <>
          <p className="enq-titulo">O que você mais quer ver aqui?</p>
          <div className="enq-opcoes enq-opcoes--lista">
            {QUER.map((o) => (
              <button key={o.id} type="button" className="chip" onClick={() => escolherQuer(o.id)}>
                {o.nome}
              </button>
            ))}
          </div>
        </>
      )}
      {passo === 3 && (
        <>
          <p className="enq-titulo"><Check size={18} aria-hidden /> Valeu! Sua resposta ajuda a decidir o que vem primeiro.</p>
          {resp?.outro ? (
            <p className="enq-nota">Sua ideia foi registrada.</p>
          ) : (
            <>
              <label className="enq-nota" htmlFor="enq-outro">Tem alguma ideia? Conta pra gente (opcional):</label>
              <textarea id="enq-outro" className="enq-texto" maxLength={280} rows={3} value={outro} onChange={(e) => setOutro(e.target.value)} />
              <button type="button" className="btn" disabled={!outro.trim()} onClick={enviarOutro}>Enviar ideia</button>
            </>
          )}
        </>
      )}
      {erro && <p className="enq-nota enq-erro">Não deu para salvar agora. Tente de novo.</p>}
    </div>
  );
}
