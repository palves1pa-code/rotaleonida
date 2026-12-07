"use client";
// /indicar: link de indicação, progresso para o Passe grátis, comissão, chave PIX e saque.
import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Crown, Gift, Share2, Wallet } from "lucide-react";
import { entrarComGoogle, iniciarConta, token, useConta } from "@/lib/nuvem";
import { precoPasse } from "@/lib/passe-preco";
import { evento } from "@/lib/eventos";

type Resumo = {
  codigo: string;
  pix: { tipo: string; chave: string; nome: string } | null;
  temPasse: boolean;
  validasParaPasse: number;
  pendentes: number;
  ganho: number;
  saldo: number;
  saqueAberto: boolean;
  indicacoes: { status: "pendente" | "valida" | "estornada"; tipo: "passe" | "comissao" | null; comissao: number; aprovadaEm: string; liberaEm: string }[];
  saques: { id: string; valor_brl: number; status: "pedido" | "pago" | "recusado"; pedido_em: string; pago_em: string | null }[];
  regras: { paraPasse: number; comissao: number; carenciaDias: number; saqueMinimo: number };
};

const reais = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dia = (s: string) => new Date(s).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const ERROS: Record<string, string> = {
  chave_invalida: "Confira a chave PIX e o nome completo do titular.",
  tipo_invalido: "Escolha o tipo da chave.",
  sem_pix: "Cadastre sua chave PIX antes de pedir o saque.",
  ja_pedido: "Você já tem um saque em andamento.",
  saldo_baixo: "O saque mínimo é de R$ 20.",
};

export function PainelIndicacao() {
  const { usuario } = useConta();
  const [r, setR] = useState<Resumo | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [pix, setPix] = useState({ tipo: "cpf", chave: "", nome: "" });
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => iniciarConta(), []);

  const carregar = useCallback(async () => {
    const tk = await token();
    if (!tk) return;
    const res = await fetch("/api/indicacao", { headers: { Authorization: `Bearer ${tk}` }, cache: "no-store" });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) return setErro("Não deu para carregar suas indicações agora. Tente de novo em instantes.");
    setR(j);
    if (j.pix) setPix({ tipo: j.pix.tipo, chave: j.pix.chave, nome: j.pix.nome ?? "" });
  }, []);
  useEffect(() => {
    if (usuario) carregar();
  }, [usuario, carregar]);

  const enviar = async (corpo: object, ok: string) => {
    setOcupado(true);
    setAviso(null);
    const tk = await token();
    const res = await fetch("/api/indicacao", { method: "POST", headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    const j = await res.json().catch(() => ({}));
    setAviso(res.ok ? ok : (ERROS[j.erro] ?? "Algo deu errado. Tente de novo."));
    setOcupado(false);
    if (res.ok) carregar();
  };

  const comissaoPorVenda = reais(Math.round(precoPasse() * 10) / 100);

  if (!usuario) {
    return (
      <div className="indicar">
        <Regras comissaoPorVenda={comissaoPorVenda} />
        <button className="btn btn-principal" onClick={() => entrarComGoogle()}>
          Entrar com Google para pegar meu link
        </button>
      </div>
    );
  }
  if (erro) return <p>{erro}</p>;
  if (!r) return <p>Carregando…</p>;

  const link = `https://rotaleonida.com/?ref=${r.codigo}`;
  const texto = `Mapa interativo do GTA 6 em português, com todos os colecionáveis, rotas e códigos: ${link}`;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      evento("indicacao_link_copiado");
      setTimeout(() => setCopiado(false), 2000);
    } catch {}
  };
  const compartilhar = async () => {
    evento("indicacao_link_compartilhado");
    if (navigator.share) await navigator.share({ title: "Rota Leonida", text: texto, url: link }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  };
  const falta = Math.max(0, r.regras.paraPasse - r.validasParaPasse);

  return (
    <div className="indicar">
      <section className="indicar-link">
        <h2>Seu link</h2>
        <div className="indicar-link__caixa">
          <code>{link.replace("https://", "")}</code>
          <button className="chip" onClick={copiar}>
            {copiado ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />} {copiado ? "Copiado" : "Copiar"}
          </button>
        </div>
        <div className="item-acoes">
          <button className="btn btn-principal" onClick={compartilhar}>
            <Share2 size={16} aria-hidden /> Compartilhar
          </button>
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener" onClick={() => evento("indicacao_whatsapp")}>
            WhatsApp
          </a>
        </div>
      </section>

      {!r.temPasse ? (
        <section className="indicar-cartao">
          <h2>
            <Gift size={20} aria-hidden /> Passe grátis
          </h2>
          <div className="indicar-progresso" aria-label={`${r.validasParaPasse} de ${r.regras.paraPasse}`}>
            {Array.from({ length: r.regras.paraPasse }, (_, i) => (
              <span key={i} className={i < r.validasParaPasse ? "ok" : i < r.validasParaPasse + r.pendentes ? "espera" : ""} />
            ))}
          </div>
          <p>
            <b>
              {r.validasParaPasse} de {r.regras.paraPasse}
            </b>{" "}
            amigos confirmados.{" "}
            {falta > 0 ? `Faltam ${falta} para o seu Passe grátis.` : "Seu Passe foi liberado!"}
            {r.pendentes > 0 && ` ${r.pendentes} ${r.pendentes === 1 ? "compra aguarda" : "compras aguardam"} os ${r.regras.carenciaDias} dias de garantia.`}
          </p>
        </section>
      ) : (
        <section className="indicar-cartao">
          <h2>
            <Wallet size={20} aria-hidden /> Sua comissão
          </h2>
          <p className="indicar-saldo">
            <b>{reais(r.saldo)}</b> <small>disponível · {reais(r.ganho)} ganhos no total</small>
          </p>
          <p>
            Você ganha {Math.round(r.regras.comissao * 100)}% de cada Passe comprado pelo seu link (hoje, {comissaoPorVenda} por venda).
            {r.pendentes > 0 && ` ${r.pendentes} ${r.pendentes === 1 ? "venda aguarda" : "vendas aguardam"} os ${r.regras.carenciaDias} dias de garantia.`}
          </p>
          <form
            className="indicar-pix"
            onSubmit={(e) => {
              e.preventDefault();
              enviar({ acao: "pix", ...pix }, "Chave PIX salva.");
            }}
          >
            <label>
              Tipo da chave
              <select value={pix.tipo} onChange={(e) => setPix({ ...pix, tipo: e.target.value })}>
                <option value="cpf">CPF</option>
                <option value="email">E-mail</option>
                <option value="telefone">Telefone</option>
                <option value="aleatoria">Chave aleatória</option>
              </select>
            </label>
            <label>
              Chave PIX
              <input value={pix.chave} onChange={(e) => setPix({ ...pix, chave: e.target.value })} required maxLength={140} />
            </label>
            <label>
              Nome completo do titular
              <input value={pix.nome} onChange={(e) => setPix({ ...pix, nome: e.target.value })} required maxLength={120} />
            </label>
            <button className="chip" disabled={ocupado}>
              Salvar chave PIX
            </button>
          </form>
          <button
            className="btn btn-principal"
            disabled={ocupado || r.saqueAberto || r.saldo < r.regras.saqueMinimo || !r.pix}
            onClick={() => enviar({ acao: "saque" }, "Saque pedido. O PIX cai em até 5 dias úteis.")}
          >
            {r.saqueAberto ? "Saque em andamento" : `Pedir saque (mínimo ${reais(r.regras.saqueMinimo)})`}
          </button>
        </section>
      )}
      {aviso && <p className="indicar-aviso">{aviso}</p>}

      {r.indicacoes.length > 0 && (
        <section>
          <h2>Suas indicações</h2>
          <ul className="indicar-lista">
            {r.indicacoes.map((i, k) => (
              <li key={k}>
                <span>Compra em {dia(i.aprovadaEm)}</span>
                <small>
                  {i.status === "pendente" && `Aguardando garantia até ${dia(i.liberaEm)}`}
                  {i.status === "valida" && (i.tipo === "comissao" ? `Confirmada · ${reais(i.comissao)}` : "Confirmada · conta para o Passe grátis")}
                  {i.status === "estornada" && "Reembolsada · não conta"}
                </small>
              </li>
            ))}
          </ul>
        </section>
      )}
      {r.saques.length > 0 && (
        <section>
          <h2>Saques</h2>
          <ul className="indicar-lista">
            {r.saques.map((s) => (
              <li key={s.id}>
                <span>
                  {reais(Number(s.valor_brl))} · {dia(s.pedido_em)}
                </span>
                <small>{s.status === "pago" ? `Pago em ${dia(s.pago_em!)}` : s.status === "recusado" ? "Recusado (fale com a gente)" : "Em andamento"}</small>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Regras comissaoPorVenda={comissaoPorVenda} />
    </div>
  );
}

function Regras({ comissaoPorVenda }: { comissaoPorVenda: string }) {
  return (
    <section className="indicar-regras">
      <h2>Como funciona</h2>
      <ol>
        <li>
          <Gift size={16} aria-hidden /> Compartilhe seu link. Quando <b>5 amigos</b> comprarem o Passe por ele, o seu Passe sai <b>de graça</b>.
        </li>
        <li>
          <Crown size={16} aria-hidden /> Já tem o Passe? Você ganha <b>10% de cada venda</b> pelo seu link ({comissaoPorVenda} por Passe hoje), pago por PIX.
        </li>
        <li>Cada compra só conta depois de 7 dias sem reembolso, o prazo de arrependimento.</li>
        <li>O saque mínimo é de R$ 20. O PIX é feito em até 5 dias úteis depois do pedido.</li>
        <li>O amigo precisa abrir o seu link e comprar com uma conta diferente da sua. Vale o primeiro link que ele usou.</li>
      </ol>
    </section>
  );
}
