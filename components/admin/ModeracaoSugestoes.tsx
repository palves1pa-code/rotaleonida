"use client";
// Fila de moderação das sugestões da comunidade (local novo ou erro num local).
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ExternalLink, Pencil, RefreshCw, X } from "lucide-react";
import { token } from "@/lib/nuvem";
import { CATEGORIA_POR_ID } from "@/lib/categorias";

type Sugestao = {
  id: string;
  criado_em: string;
  tipo: "novo" | "erro";
  ponto_id: string | null;
  categoria: string | null;
  nome: string | null;
  descricao: string;
  lng: number | null;
  lat: number | null;
  status: "pendente" | "aprovada" | "recusada";
  moderado_por: string | null;
  observacao: string | null;
  email: string | null;
};
type Filtro = "pendente" | "aprovada" | "recusada" | "todas";

const data = (s: string) => new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function ModeracaoSugestoes({ onPendentes }: { onPendentes?(n: number): void }) {
  const [lista, setLista] = useState<Sugestao[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("pendente");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [edicao, setEdicao] = useState<{ id: string; nome: string; descricao: string } | null>(null);

  const carregar = useCallback(async () => {
    setErro(null);
    const tk = await token();
    if (!tk) return;
    const r = await fetch("/api/admin/sugestoes", { headers: { Authorization: `Bearer ${tk}` }, cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setErro("Não deu para carregar as sugestões.");
    setLista(j.sugestoes);
    onPendentes?.(j.sugestoes.filter((s: Sugestao) => s.status === "pendente").length);
  }, [onPendentes]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const moderar = async (s: Sugestao, status: Sugestao["status"]) => {
    let observacao: string | null = null;
    if (status === "recusada") {
      observacao = window.prompt("Motivo da recusa (opcional):", "");
      if (observacao === null) return;
    }
    setOcupado(s.id);
    const tk = await token();
    const r = await fetch("/api/admin/sugestoes", {
      method: "POST",
      headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        id: s.id, status, observacao,
        ...(edicao?.id === s.id ? { nome: edicao.nome, descricao: edicao.descricao } : {}),
      }),
    });
    setOcupado(null);
    if (!r.ok) return window.alert("Não deu certo. Tente de novo.");
    setEdicao(null);
    carregar();
  };

  const visiveis = useMemo(() => (lista ?? []).filter((s) => filtro === "todas" || s.status === filtro), [lista, filtro]);

  return (
    <div className="admin-sugestoes">
      <p className="dica">
        Locais novos aprovados aparecem no mapa de todo mundo (em até 5 minutos). Erros aprovados ficam marcados aqui como
        resolvidos: a correção nos dados é feita à parte.
      </p>
      <div className="admin-filtros">
        {(
          [
            ["pendente", "Pendentes"],
            ["aprovada", "Aprovadas"],
            ["recusada", "Recusadas"],
            ["todas", "Todas"],
          ] as [Filtro, string][]
        ).map(([f, nome]) => (
          <button key={f} className={`chip ${filtro === f ? "ativo" : ""}`} aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
            {nome} ({(lista ?? []).filter((s) => f === "todas" || s.status === f).length})
          </button>
        ))}
        <button className="chip" onClick={carregar} aria-label="Atualizar">
          <RefreshCw size={14} aria-hidden /> Atualizar
        </button>
      </div>
      {erro && <p className="passe-nota--aviso">{erro}</p>}
      {!lista && !erro && <p>Carregando…</p>}
      {lista && visiveis.length === 0 && <p>Nada aqui.</p>}
      <ul className="admin-sugestoes__lista">
        {visiveis.map((s) => {
          const linkMapa = s.lng !== null && s.lat !== null ? `/?centro=${s.lng.toFixed(5)},${s.lat.toFixed(5)},6.5` : null;
          return (
            <li key={s.id} className={`admin-sugestao admin-sugestao--${s.status}`}>
              <div className="admin-sugestao__topo">
                <span className={`admin-status ${s.tipo === "novo" ? "admin-status--premium" : "admin-status--off"}`}>
                  {s.tipo === "novo" ? "Local novo" : "Erro"}
                </span>
                <b>{s.nome ?? "—"}</b>
                {s.categoria && <small>{CATEGORIA_POR_ID[s.categoria]?.nome ?? s.categoria}</small>}
                <small>
                  {data(s.criado_em)} · {s.email ?? "anônimo"}
                </small>
              </div>
              {edicao?.id === s.id ? (
                <div className="admin-sugestao__edicao">
                  <label>
                    Nome no mapa
                    <input value={edicao.nome} maxLength={120} onChange={(e) => setEdicao({ ...edicao, nome: e.target.value })} />
                  </label>
                  <label>
                    Onde fica (texto do mapa)
                    <textarea value={edicao.descricao} maxLength={1000} rows={3} onChange={(e) => setEdicao({ ...edicao, descricao: e.target.value })} />
                  </label>
                  <small>As mudanças são salvas quando você aprova (ou recusa).</small>
                </div>
              ) : (
                <p>{s.descricao}</p>
              )}
              <div className="admin-sugestao__acoes">
                {linkMapa && (
                  <a className="chip" href={linkMapa} target="_blank" rel="noreferrer">
                    <ExternalLink size={14} aria-hidden /> Ver no mapa
                  </a>
                )}
                {s.tipo === "novo" && s.status === "pendente" && edicao?.id !== s.id && (
                  <button className="chip" onClick={() => setEdicao({ id: s.id, nome: s.nome ?? "", descricao: s.descricao })}>
                    <Pencil size={14} aria-hidden /> Editar texto
                  </button>
                )}
                {s.status !== "aprovada" && (
                  <button className="chip liberar" disabled={ocupado === s.id} onClick={() => moderar(s, "aprovada")}>
                    <Check size={14} aria-hidden /> {s.tipo === "novo" ? "Aprovar e publicar" : "Marcar resolvido"}
                  </button>
                )}
                {s.status !== "recusada" && (
                  <button className="chip revogar" disabled={ocupado === s.id} onClick={() => moderar(s, "recusada")}>
                    <X size={14} aria-hidden /> Recusar
                  </button>
                )}
                {s.status !== "pendente" && <small>{s.status} por {s.moderado_por}{s.observacao ? ` · ${s.observacao}` : ""}</small>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
