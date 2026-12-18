"use client";
// Perfil do Flagra: /flagra/perfil?u=usuario
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Clock, Flag, ImagePlus, Pencil, X } from "lucide-react";
import { entrarComGoogle, useConta } from "@/lib/nuvem";
import { evento } from "@/lib/eventos";
import {
  deixarDeSeguir, linkPerfil, linkPost, listaSeguidores, numerosDoPerfil, perfilPorUsuario, postsDe, quemEuSigo, salvarBio, seguir,
  urlFotoPost, type Perfil, type Post,
} from "@/lib/flagra";
import { Avatar, Denunciar, MarcaFlagra, n } from "./comum";

export function PerfilFlagra() {
  const busca = useSearchParams();
  const usuario = (busca.get("u") ?? "").toLowerCase();
  const conta = useConta();
  const meu = conta.usuario?.id ?? null;
  const [perfil, setPerfil] = useState<Perfil | null | undefined>(undefined);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [numeros, setNumeros] = useState<{ posts: number; seguidores: number; seguindo: number } | null>(null);
  const [sigo, setSigo] = useState(false);
  const [editando, setEditando] = useState(false);
  const [bio, setBio] = useState("");
  const [lista, setLista] = useState<{ modo: "seguidores" | "seguindo"; nomes: string[] | null } | null>(null);
  const [denuncia, setDenuncia] = useState(false);

  useEffect(() => {
    if (!usuario) return setPerfil(null);
    setPerfil(undefined);
    perfilPorUsuario(usuario).then(setPerfil).catch(() => setPerfil(null));
  }, [usuario]);
  useEffect(() => {
    if (!perfil) return;
    setBio(perfil.bio ?? "");
    postsDe(perfil.user_id).then(setPosts).catch(() => setPosts([]));
    numerosDoPerfil(perfil.user_id).then(setNumeros).catch(() => {});
  }, [perfil, meu]);
  useEffect(() => {
    if (!meu || !perfil) return setSigo(false);
    quemEuSigo(meu).then((ids) => setSigo(ids.includes(perfil.user_id))).catch(() => {});
  }, [meu, perfil]);

  const meuPerfil = !!perfil && meu === perfil.user_id;
  const visiveis = useMemo(() => (posts ?? []).filter((p) => p.status === "aprovado"), [posts]);
  const emAnalise = useMemo(() => (posts ?? []).filter((p) => p.status !== "aprovado"), [posts]);

  if (perfil === undefined) return <p className="dica">Carregando perfil…</p>;
  if (perfil === null) {
    return (
      <div className="flagra">
        <Link prefetch={false} href="/flagra" className="flagra-voltar"><ArrowLeft size={18} aria-hidden /> Voltar ao feed</Link>
        <div className="galera-vazio"><p><b>Perfil não encontrado.</b> Confira o @ e tente de novo.</p></div>
      </div>
    );
  }

  const alternarSeguir = async () => {
    if (!meu) return entrarComGoogle();
    const antes = sigo;
    setSigo(!antes);
    setNumeros((x) => (x ? { ...x, seguidores: x.seguidores + (antes ? -1 : 1) } : x));
    try {
      if (antes) await deixarDeSeguir(meu, perfil.user_id);
      else {
        await seguir(meu, perfil.user_id);
        evento("flagra_seguir");
      }
    } catch {
      setSigo(antes);
      setNumeros((x) => (x ? { ...x, seguidores: x.seguidores + (antes ? 1 : -1) } : x));
    }
  };
  const abrirLista = async (modo: "seguidores" | "seguindo") => {
    setLista({ modo, nomes: null });
    const nomes = await listaSeguidores(perfil.user_id, modo).catch(() => []);
    setLista({ modo, nomes });
  };

  return (
    <div className="flagra">
      <Link prefetch={false} href="/flagra" className="flagra-voltar"><ArrowLeft size={18} aria-hidden /> <MarcaFlagra tamanho={22} /></Link>
      <header className="flagra-perfil">
        <Avatar usuario={perfil.usuario} tam={84} />
        <div className="flagra-perfil__info">
          <h1>@{perfil.usuario}</h1>
          {numeros && (
            <p className="flagra-perfil__numeros">
              <span><b>{n(numeros.posts)}</b> {numeros.posts === 1 ? "post" : "posts"}</span>
              <button type="button" onClick={() => abrirLista("seguidores")}><b>{n(numeros.seguidores)}</b> {numeros.seguidores === 1 ? "seguidor" : "seguidores"}</button>
              <button type="button" onClick={() => abrirLista("seguindo")}><b>{n(numeros.seguindo)}</b> seguindo</button>
            </p>
          )}
          {editando ? (
            <div className="flagra-bio-edit">
              <textarea className="galera-input" rows={2} maxLength={160} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Conte quem você é em Leonida…" aria-label="Bio" />
              <div className="galera-acoes">
                <button type="button" className="btn btn-principal" onClick={async () => { await salvarBio(perfil.user_id, bio).catch(() => {}); setPerfil({ ...perfil, bio: bio.trim() || null }); setEditando(false); }}>Salvar</button>
                <button type="button" className="btn" onClick={() => { setBio(perfil.bio ?? ""); setEditando(false); }}>Cancelar</button>
              </div>
            </div>
          ) : (
            perfil.bio && <p className="flagra-perfil__bio">{perfil.bio}</p>
          )}
          {perfil.bloqueado && <p className="galera-erro">Este perfil está suspenso.</p>}
          <div className="galera-acoes">
            {meuPerfil ? (
              !editando && <button type="button" className="btn" onClick={() => setEditando(true)}><Pencil size={16} aria-hidden /> Editar bio</button>
            ) : (
              <>
                <button type="button" className={`btn${sigo ? "" : " btn-principal"}`} onClick={alternarSeguir}>{sigo ? "Seguindo" : "Seguir"}</button>
                {meu && <button type="button" className="btn-icone" aria-label="Denunciar perfil" onClick={() => setDenuncia((d) => !d)}><Flag size={18} /></button>}
              </>
            )}
          </div>
          {denuncia && meu && <Denunciar meu={meu} tipo="perfil" alvo={perfil.user_id} onFeito={() => setDenuncia(false)} />}
        </div>
      </header>

      {lista && (
        <div className="flagra-caixa">
          <div className="galera-form__cab">
            <h3>{lista.modo === "seguidores" ? "Seguidores" : "Seguindo"}</h3>
            <button type="button" className="btn-icone" aria-label="Fechar" onClick={() => setLista(null)}><X size={18} /></button>
          </div>
          {lista.nomes === null ? <p className="dica">Carregando…</p> : lista.nomes.length === 0 ? <p className="dica">Ninguém ainda.</p> : (
            <ul className="flagra-lista">
              {lista.nomes.map((u) => (
                <li key={u}><Link prefetch={false} href={linkPerfil(u)} onClick={() => setLista(null)}><Avatar usuario={u} tam={30} /> @{u}</Link></li>
              ))}
            </ul>
          )}
        </div>
      )}

      {meuPerfil && emAnalise.length > 0 && (
        <details className="galera-meus" open={emAnalise.some((p) => p.status === "pendente")}>
          <summary>Em análise e recusados ({emAnalise.length})</summary>
          <ul>
            {emAnalise.map((p) => (
              <li key={p.id}>
                <Link prefetch={false} href={linkPost(p.id)} className="galera-meus__abrir">
                  {p.status === "pendente" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={urlFotoPost(p)} alt="" width={96} height={54} loading="lazy" />
                  ) : (
                    <span className="galera-sem-foto galera-meus__sem"><X size={18} aria-hidden /></span>
                  )}
                  <span>
                    <b>{p.legenda?.slice(0, 60) || "Sem legenda"}</b>
                    <small className={`galera-status galera-status--${p.status}`}>
                      {p.status === "pendente" ? <><Clock size={12} aria-hidden /> Em análise</> : "Recusado"}
                    </small>
                    {p.motivo && <small>Motivo: {p.motivo}</small>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}

      {posts === null ? (
        <p className="dica">Carregando posts…</p>
      ) : visiveis.length === 0 ? (
        <div className="galera-vazio">
          <ImagePlus size={28} aria-hidden />
          <p>{meuPerfil ? <><b>Seu perfil está vazio.</b> <Link prefetch={false} href="/flagra">Volte ao feed</Link> e toque em Postar.</> : <b>Nenhum post ainda.</b>}</p>
        </div>
      ) : (
        <ul className="flagra-grade">
          {visiveis.map((p) => (
            <li key={p.id}>
              <Link prefetch={false} href={linkPost(p.id)} aria-label={p.legenda ? `Post: ${p.legenda.slice(0, 80)}` : "Abrir post"}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={urlFotoPost(p)} alt="" loading="lazy" decoding="async" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
