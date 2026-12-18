"use client";
// Feed do Flagra: "Para você" (todos os posts aprovados) e "Seguindo" (só de quem eu sigo).
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bell, Camera, ImagePlus, UserRound } from "lucide-react";
import { loginDisponivel, useConta } from "@/lib/nuvem";
import { evento } from "@/lib/eventos";
import {
  feed, linkPerfil, linkPost, marcarNotificacoesVistas, minhasCurtidas, notificacoes, notificacoesVistasEm, POR_PAGINA,
  quemEuSigo, tempoRelativo, type Notificacao, type Post,
} from "@/lib/flagra";
import { Avatar, CartaoPost, MarcaFlagra, PublicarPost, useCurtidas, useMeuPerfil } from "./comum";

type Aba = "todos" | "seguindo";

export function FlagraApp() {
  const conta = useConta();
  const meu = conta.usuario?.id ?? null;
  const { perfil } = useMeuPerfil();
  const [aba, setAba] = useState<Aba>("todos");
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [pagina, setPagina] = useState(0);
  const [mais, setMais] = useState(false);
  const [sigo, setSigo] = useState<string[] | null>(null);
  const [iniciais, setIniciais] = useState<Set<string>>(new Set());
  const [publicando, setPublicando] = useState(false);
  const [painel, setPainel] = useState(false);
  const [notif, setNotif] = useState<Notificacao[] | null>(null);

  useEffect(() => {
    if (meu) quemEuSigo(meu).then(setSigo).catch(() => setSigo([]));
    else setSigo(null);
  }, [meu]);

  useEffect(() => {
    if (!loginDisponivel()) return setPosts([]);
    if (aba === "seguindo" && sigo === null) return;
    let vivo = true;
    feed(pagina, aba === "seguindo" ? (sigo ?? []) : undefined)
      .then((l) => {
        if (!vivo) return;
        setPosts((a) => (pagina === 0 ? l : [...(a ?? []), ...l]));
        setMais(l.length === POR_PAGINA);
      })
      .catch(() => vivo && setPosts((a) => a ?? []));
    return () => {
      vivo = false;
    };
  }, [aba, pagina, sigo]);

  const ids = useMemo(() => (posts ?? []).map((p) => p.id).join(","), [posts]);
  useEffect(() => {
    if (!meu || !ids) return;
    minhasCurtidas(meu, ids.split(",")).then(setIniciais).catch(() => {});
  }, [meu, ids]);
  const [curtidos, alternar] = useCurtidas(posts ?? [], (f) => setPosts((p) => f(p ?? [])), iniciais);

  useEffect(() => {
    if (meu) notificacoes().then(setNotif).catch(() => setNotif([]));
    else setNotif(null);
  }, [meu]);
  const novas = useMemo(() => {
    const visto = notificacoesVistasEm();
    return (notif ?? []).filter((x) => new Date(x.criado_em).getTime() > visto).length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notif, painel]);

  const trocarAba = (a: Aba) => {
    if (a === aba) return;
    setAba(a);
    setPagina(0);
    setPosts(null);
  };

  return (
    <div className="flagra">
      <header className="flagra__topo">
        <div>
          <MarcaFlagra tamanho={44} />
          <p className="flagra__lema">A rede de prints de Leonida. Poste seus flagras do jogo, siga a galera, curta e comente.</p>
        </div>
        <div className="flagra__botoes">
          {loginDisponivel() && (
            <button type="button" className="btn btn-principal" onClick={() => { setPublicando(true); evento("flagra_publicar_aberto"); }}>
              <Camera size={18} aria-hidden /> Postar
            </button>
          )}
          {meu && (
            <button type="button" className="btn-icone flagra-sino" aria-expanded={painel} aria-label={`Notificações${novas ? ` (${novas} novas)` : ""}`}
              onClick={() => { setPainel((p) => !p); if (!painel) marcarNotificacoesVistas(); }}>
              <Bell size={20} />
              {novas > 0 && !painel && <span className="flagra-sino__n">{novas > 9 ? "9+" : novas}</span>}
            </button>
          )}
          {perfil && (
            <Link prefetch={false} className="btn-icone" href={linkPerfil(perfil.usuario)} aria-label="Meu perfil"><UserRound size={20} /></Link>
          )}
        </div>
      </header>

      {painel && <PainelNotificacoes lista={notif} />}

      {publicando && (
        <PublicarPost onFechar={() => setPublicando(false)} onEnviado={() => { setPublicando(false); if (perfil) location.assign(linkPerfil(perfil.usuario)); }} />
      )}

      <div className="flagra-abas" role="tablist" aria-label="Feed">
        <button type="button" role="tab" aria-selected={aba === "todos"} onClick={() => trocarAba("todos")}>Para você</button>
        <button type="button" role="tab" aria-selected={aba === "seguindo"} onClick={() => trocarAba("seguindo")} disabled={!meu} title={meu ? undefined : "Entre para ver quem você segue"}>
          Seguindo
        </button>
      </div>

      {posts === null ? (
        <p className="dica">Carregando…</p>
      ) : posts.length === 0 ? (
        <div className="galera-vazio">
          <ImagePlus size={28} aria-hidden />
          {aba === "seguindo" ? (
            <p><b>Nada por aqui ainda.</b> Siga a galera pelo perfil de cada um para ver os posts deles nesta aba.</p>
          ) : (
            <p><b>O Flagra acabou de abrir.</b> Poste o primeiro print do jogo e inaugure o feed.</p>
          )}
        </div>
      ) : (
        <div className="flagra-feed">
          {posts.map((p) => (
            <CartaoPost key={p.id} post={p} curtido={curtidos.has(p.id)} onCurtir={alternar} onApagado={(id) => setPosts((ps) => (ps ?? []).filter((x) => x.id !== id))} />
          ))}
          {mais && <button type="button" className="btn" onClick={() => setPagina((x) => x + 1)}>Ver mais</button>}
        </div>
      )}

      <p className="dica flagra-rodape">
        <Link prefetch={false} href="/flagra/snapmatic">Como o Snapmatic funciona no GTA 6</Link> · <Link prefetch={false} href="/regras-da-comunidade">Regras da comunidade</Link>.
        O Flagra é uma rede de fãs da Rota Leonida, sem ligação com a Rockstar Games.
      </p>
    </div>
  );
}

function PainelNotificacoes({ lista }: { lista: Notificacao[] | null }) {
  if (lista === null) return <div className="flagra-caixa"><p className="dica">Carregando…</p></div>;
  if (!lista.length) return <div className="flagra-caixa"><p className="dica">Sem notificações por enquanto.</p></div>;
  const frase = (x: Notificacao) => {
    switch (x.tipo) {
      case "curtida": return <>curtiu seu post</>;
      case "comentario": return <>comentou: “{x.texto}”</>;
      case "seguidor": return <>começou a seguir você</>;
      case "aprovado": return <>Seu post foi aprovado e já está no feed</>;
      case "recusado": return <>Seu post não foi aprovado{x.texto ? `: ${x.texto}` : ""}</>;
    }
  };
  return (
    <div className="flagra-caixa">
      <h3>Notificações</h3>
      <ul className="flagra-notif">
        {lista.map((x, i) => {
          const conteudo = (
            <>
              {x.usuario ? <Avatar usuario={x.usuario} tam={30} /> : <MarcaFlagra tamanho={30} comNome={false} />}
              <span>{x.usuario && <b>@{x.usuario} </b>}{frase(x)} <small className="dica">{tempoRelativo(x.criado_em)}</small></span>
            </>
          );
          const href = x.post_id ? linkPost(x.post_id) : x.usuario ? linkPerfil(x.usuario) : null;
          return <li key={i}>{href ? <Link prefetch={false} href={href}>{conteudo}</Link> : <span>{conteudo}</span>}</li>;
        })}
      </ul>
    </div>
  );
}
