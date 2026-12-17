"use client";
// Fila de aprovação dos Looks da galera: o print só aparece para todos depois de aprovado aqui.
import { useCallback, useEffect, useState } from "react";
import { Ban, Check, RefreshCw, X } from "lucide-react";
import { bloquearUsuario, looksPorStatus, moderarLook, urlFotoLook, type LookGalera, type StatusLook } from "@/lib/galera";
import { carregarPecas, type Catalogo } from "@/lib/pecas-cliente";

const data = (s: string) => new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function ModeracaoLooks({ onPendentes }: { onPendentes?(n: number): void }) {
  const [filtro, setFiltro] = useState<StatusLook>("pendente");
  const [lista, setLista] = useState<LookGalera[] | null>(null);
  const [cat, setCat] = useState<Catalogo | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [recusando, setRecusando] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");

  const carregar = useCallback(async () => {
    setErro(null);
    try {
      const l = await looksPorStatus(filtro);
      setLista(l);
      if (filtro === "pendente") onPendentes?.(l.length);
    } catch {
      setErro("Não deu para carregar os looks.");
    }
  }, [filtro, onPendentes]);
  useEffect(() => { carregar(); }, [carregar]);
  useEffect(() => { carregarPecas().then(setCat).catch(() => {}); }, []);

  const moderar = async (l: LookGalera, status: "aprovado" | "recusado", m: string | null = null) => {
    setOcupado(l.id);
    try {
      await moderarLook(l, status, m);
      setRecusando(null);
      setMotivo("");
      await carregar();
    } catch {
      setErro("Não deu para salvar.");
    }
    setOcupado(null);
  };

  return (
    <div className="admin-looks">
      <div className="admin-abas">
        {(["pendente", "aprovado", "recusado"] as const).map((s) => (
          <button key={s} className={`chip ${filtro === s ? "ativo" : ""}`} onClick={() => setFiltro(s)}>
            {s === "pendente" ? "Em análise" : s === "aprovado" ? "Aprovados" : "Recusados"}
          </button>
        ))}
        <button className="chip" onClick={carregar} aria-label="Atualizar"><RefreshCw size={14} /></button>
      </div>
      {erro && <p className="passe-nota--aviso">{erro}</p>}
      {lista?.length === 0 && <p className="dica">Nada aqui.</p>}
      <ul className="admin-looks__lista">
        {lista?.map((l) => (
          <li key={l.id} className="admin-look">
            {l.status !== "recusado" && (
              <a href={urlFotoLook(l)} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={urlFotoLook(l)} alt="" loading="lazy" />
              </a>
            )}
            <div>
              <b>{l.titulo}</b>
              <small>@{l.usuario} · {l.quem === "J" ? "Jason" : "Lucia"} · {data(l.criado_em)}</small>
              <ul className="admin-look__pecas">
                {l.pecas.map((s) => <li key={s}>{cat?.porSlug.get(s)?.nome ?? s}</li>)}
              </ul>
              {l.motivo && <small>Motivo: {l.motivo}</small>}
              {recusando === l.id ? (
                <div className="admin-look__acoes">
                  <input value={motivo} maxLength={300} placeholder="Motivo (o autor vê)" onChange={(e) => setMotivo(e.target.value)} />
                  <button className="btn btn-perigo" disabled={ocupado === l.id} onClick={() => moderar(l, "recusado", motivo.trim() || null)}>Recusar</button>
                  <button className="btn" onClick={() => setRecusando(null)}>Cancelar</button>
                </div>
              ) : (
                <div className="admin-look__acoes">
                  {l.status !== "aprovado" && l.status !== "recusado" && (
                    <button className="btn btn-principal" disabled={ocupado === l.id} onClick={() => moderar(l, "aprovado")}><Check size={16} /> Aprovar</button>
                  )}
                  {l.status !== "recusado" && (
                    <button className="btn" disabled={ocupado === l.id} onClick={() => setRecusando(l.id)}><X size={16} /> {l.status === "aprovado" ? "Tirar do ar" : "Recusar"}</button>
                  )}
                  <button className="btn" disabled={ocupado === l.id} onClick={async () => { setOcupado(l.id); await bloquearUsuario(l.user_id, true).catch(() => setErro("Não deu para bloquear.")); setOcupado(null); }}>
                    <Ban size={16} /> Bloquear @{l.usuario}
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
