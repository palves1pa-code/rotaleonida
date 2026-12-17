"use client";
// Moderação do Flagra: fila de posts (só aparecem depois de aprovados) e denúncias de posts, comentários e perfis.
import { useCallback, useEffect, useState } from "react";
import { Ban, Check, RefreshCw, Trash2, X } from "lucide-react";
import { bloquearUsuario } from "@/lib/galera";
import {
  apagarComentario, linkPerfil, linkPost, listarDenuncias, moderarPost, postsPorStatus, resolverDenuncias, urlFotoPost,
  type Denuncia, type Post, type StatusPost,
} from "@/lib/flagra";

const data = (s: string) => new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
type Filtro = StatusPost | "denuncias";

export function ModeracaoFlagra({ onPendentes }: { onPendentes?(n: number): void }) {
  const [filtro, setFiltro] = useState<Filtro>("pendente");
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [denuncias, setDenuncias] = useState<Denuncia[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [recusando, setRecusando] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");

  const carregar = useCallback(async () => {
    setErro(null);
    try {
      if (filtro === "denuncias") setDenuncias(await listarDenuncias());
      else {
        const l = await postsPorStatus(filtro);
        setPosts(l);
        if (filtro === "pendente") onPendentes?.(l.length);
      }
    } catch {
      setErro("Não deu para carregar.");
    }
  }, [filtro, onPendentes]);
  useEffect(() => { carregar(); }, [carregar]);

  const acao = async (id: string, f: () => Promise<unknown>) => {
    setOcupado(id);
    try {
      await f();
      setRecusando(null);
      setMotivo("");
      await carregar();
    } catch {
      setErro("Não deu para salvar.");
    }
    setOcupado(null);
  };

  const botoesPost = (p: Post, aoFim?: () => Promise<unknown>) =>
    recusando === p.id ? (
      <div className="admin-look__acoes">
        <input value={motivo} maxLength={300} placeholder="Motivo (o autor vê)" onChange={(e) => setMotivo(e.target.value)} />
        <button className="btn btn-perigo" disabled={ocupado === p.id} onClick={() => acao(p.id, async () => { await moderarPost(p, "recusado", motivo.trim() || null); await aoFim?.(); })}>Recusar</button>
        <button className="btn" onClick={() => setRecusando(null)}>Cancelar</button>
      </div>
    ) : (
      <div className="admin-look__acoes">
        {p.status === "pendente" && (
          <button className="btn btn-principal" disabled={ocupado === p.id} onClick={() => acao(p.id, () => moderarPost(p, "aprovado", null))}><Check size={16} /> Aprovar</button>
        )}
        {p.status !== "recusado" && (
          <button className="btn" disabled={ocupado === p.id} onClick={() => setRecusando(p.id)}><X size={16} /> {p.status === "aprovado" ? "Tirar do ar" : "Recusar"}</button>
        )}
        <button className="btn" disabled={ocupado === p.id} onClick={() => acao(p.id, () => bloquearUsuario(p.user_id, true))}><Ban size={16} /> Bloquear @{p.usuario}</button>
      </div>
    );

  return (
    <div className="admin-looks">
      <div className="admin-abas">
        {(["pendente", "aprovado", "recusado", "denuncias"] as const).map((s) => (
          <button key={s} className={`chip ${filtro === s ? "ativo" : ""}`} onClick={() => setFiltro(s)}>
            {s === "pendente" ? "Em análise" : s === "aprovado" ? "Aprovados" : s === "recusado" ? "Recusados" : "Denúncias"}
          </button>
        ))}
        <button className="chip" onClick={carregar} aria-label="Atualizar"><RefreshCw size={14} /></button>
      </div>
      {erro && <p className="passe-nota--aviso">{erro}</p>}

      {filtro !== "denuncias" && (
        <>
          {posts?.length === 0 && <p className="dica">Nada aqui.</p>}
          <ul className="admin-looks__lista">
            {posts?.map((p) => (
              <li key={p.id} className="admin-look">
                {p.status !== "recusado" && (
                  <a href={urlFotoPost(p)} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={urlFotoPost(p)} alt="" loading="lazy" />
                  </a>
                )}
                <div>
                  <b>{p.legenda || "Sem legenda"}</b>
                  <small><a href={linkPerfil(p.usuario ?? "")} target="_blank" rel="noopener noreferrer">@{p.usuario}</a> · {data(p.criado_em)} · {p.curtidas} curtidas · {p.comentarios} comentários</small>
                  {p.motivo && <small>Motivo: {p.motivo}</small>}
                  {botoesPost(p)}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {filtro === "denuncias" && (
        <>
          {denuncias?.length === 0 && <p className="dica">Nenhuma denúncia.</p>}
          <ul className="admin-looks__lista">
            {denuncias?.map((d) => (
              <li key={d.id} className="admin-look">
                {d.post && d.post.status !== "recusado" && (
                  <a href={urlFotoPost(d.post)} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={urlFotoPost(d.post)} alt="" loading="lazy" />
                  </a>
                )}
                <div>
                  <b>Denúncia de {d.tipo === "post" ? "post" : d.tipo === "comentario" ? "comentário" : "perfil"}</b>
                  <small>{data(d.criado_em)}{d.motivo ? ` · “${d.motivo}”` : ""}</small>
                  {d.tipo === "post" && (d.post ? (
                    <>
                      <small><a href={linkPost(d.post.id)} target="_blank" rel="noopener noreferrer">Abrir post</a> de @{d.post.usuario}: {d.post.legenda ?? "sem legenda"}</small>
                      {botoesPost(d.post, () => resolverDenuncias("post", d.alvo))}
                    </>
                  ) : <small>O post já foi apagado.</small>)}
                  {d.tipo === "comentario" && (d.comentario ? (
                    <>
                      <small>@{d.comentario.usuario}: “{d.comentario.texto}” · <a href={linkPost(d.comentario.post_id)} target="_blank" rel="noopener noreferrer">ver post</a></small>
                      <div className="admin-look__acoes">
                        <button className="btn btn-perigo" disabled={ocupado === d.id} onClick={() => acao(d.id, async () => { await apagarComentario(d.alvo); await resolverDenuncias("comentario", d.alvo); })}>
                          <Trash2 size={16} /> Apagar comentário
                        </button>
                        <button className="btn" disabled={ocupado === d.id} onClick={() => acao(d.id, () => bloquearUsuario(d.comentario!.user_id, true))}><Ban size={16} /> Bloquear @{d.comentario.usuario}</button>
                      </div>
                    </>
                  ) : <small>O comentário já foi apagado.</small>)}
                  {d.tipo === "perfil" && (d.perfil ? (
                    <>
                      <small><a href={linkPerfil(d.perfil.usuario)} target="_blank" rel="noopener noreferrer">@{d.perfil.usuario}</a>{d.perfil.bio ? `: ${d.perfil.bio}` : ""}{d.perfil.bloqueado ? " · já bloqueado" : ""}</small>
                      <div className="admin-look__acoes">
                        {!d.perfil.bloqueado && (
                          <button className="btn btn-perigo" disabled={ocupado === d.id} onClick={() => acao(d.id, async () => { await bloquearUsuario(d.alvo, true); await resolverDenuncias("perfil", d.alvo); })}>
                            <Ban size={16} /> Bloquear
                          </button>
                        )}
                      </div>
                    </>
                  ) : <small>O perfil não existe mais.</small>)}
                  <div className="admin-look__acoes">
                    <button className="btn" disabled={ocupado === d.id} onClick={() => acao(d.id, () => resolverDenuncias(d.tipo, d.alvo))}>Ignorar denúncia</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
