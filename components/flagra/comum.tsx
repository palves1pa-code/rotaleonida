"use client";
// Peças do Flagra usadas no feed, no perfil e na página do post.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Flag, Heart, ImagePlus, LogIn, MessageCircle, Send, Share2, Trash2, X } from "lucide-react";
import { entrarComGoogle, loginDisponivel, useConta } from "@/lib/nuvem";
import { evento } from "@/lib/eventos";
import { formatarNumero } from "@/lib/texto";
import { comprimir, criarPerfil, USUARIO_VALIDO } from "@/lib/galera";
import {
  apagarComentario, apagarPost, comentar, comentariosDe, curtir, denunciar, descurtir, linkPerfil, linkPost,
  perfilPorId, publicarPost, tempoRelativo, urlFotoPost, type Comentario, type Perfil, type Post,
} from "@/lib/flagra";

/** Ícone próprio do Flagra (câmera com flash) + nome em letra cursiva */
export function MarcaFlagra({ tamanho = 40, comNome = true }: { tamanho?: number; comNome?: boolean }) {
  return (
    <span className="flagra-marca">
      <svg width={tamanho} height={tamanho} viewBox="0 0 48 48" aria-hidden>
        <defs>
          <linearGradient id="flagra-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFD25A" />
            <stop offset="0.55" stopColor="#FF9A3C" />
            <stop offset="1" stopColor="#FF4F7B" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#flagra-g)" />
        <path d="M14 17.5h4.2l2.2-3.3h7.2l2.2 3.3H34a3 3 0 0 1 3 3V32a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V20.5a3 3 0 0 1 3-3Z" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
        <circle cx="24" cy="26.2" r="5.4" fill="none" stroke="#fff" strokeWidth="2.6" />
        <path d="M38.5 8.5l1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#fff" />
      </svg>
      {comNome && <span className="flagra-marca__nome">Flagra</span>}
    </span>
  );
}

const CORES = ["#FF9A3C", "#FF4F7B", "#5FD3CF", "#B07CFF", "#FFD25A", "#3CC98B"];
export function Avatar({ usuario, tam = 36 }: { usuario: string | null; tam?: number }) {
  const u = usuario ?? "?";
  let h = 0;
  for (const c of u) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span className="flagra-avatar" style={{ width: tam, height: tam, fontSize: tam * 0.45, background: CORES[h % CORES.length] }} aria-hidden>
      {u[0]?.toUpperCase()}
    </span>
  );
}

export const n = (x: number) => formatarNumero(x);

/** Meu perfil do Flagra: undefined = carregando, null = ainda não escolheu @ */
export function useMeuPerfil() {
  const conta = useConta();
  const uid = conta.usuario?.id ?? null;
  const [perfil, setPerfil] = useState<Perfil | null | undefined>(undefined);
  useEffect(() => {
    if (!uid) return setPerfil(undefined);
    perfilPorId(uid).then(setPerfil).catch(() => setPerfil(null));
  }, [uid]);
  return { uid, perfil, setPerfil };
}

/** Pede login e @ antes de qualquer ação. Mostra os filhos só quando tem perfil. */
export function PrecisaPerfil({ children, motivo, onFechar }: { children: React.ReactNode; motivo: string; onFechar?(): void }) {
  const { uid, perfil, setPerfil } = useMeuPerfil();
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  if (!loginDisponivel()) return <p className="dica">O login está indisponível no momento.</p>;
  if (!uid) {
    return (
      <div className="flagra-caixa">
        <p><b>Entre com sua conta Google</b> {motivo}</p>
        <div className="galera-acoes">
          <button type="button" className="btn btn-principal" onClick={() => entrarComGoogle()}><LogIn size={18} aria-hidden /> Entrar com Google</button>
          {onFechar && <button type="button" className="btn" onClick={onFechar}>Agora não</button>}
        </div>
      </div>
    );
  }
  if (perfil === undefined) return <p className="dica">Carregando…</p>;
  if (perfil?.bloqueado) return <div className="flagra-caixa"><p>Sua conta não pode publicar nem comentar. Se achar que foi engano, fale com a gente.</p></div>;
  if (!perfil) {
    const salvar = async () => {
      const u = nome.trim().toLowerCase();
      if (!USUARIO_VALIDO.test(u)) return setErro("Use de 3 a 20 letras minúsculas, números, ponto ou _.");
      const r = await criarPerfil(uid, u);
      if (r === "usado") return setErro("Esse nome já tem dono. Tente outro.");
      if (r === "erro") return setErro("Não deu para salvar agora. Tente de novo.");
      evento("flagra_perfil_criado");
      setPerfil(await perfilPorId(uid));
    };
    return (
      <div className="flagra-caixa">
        <h3>Escolha seu @ no Flagra</h3>
        <p className="dica">Ele aparece nos seus posts, comentários e nos Looks da galera. Não dá para trocar depois.</p>
        <label className="galera-campo">
          <span>@</span>
          <input value={nome} onChange={(e) => { setNome(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, "")); setErro(null); }}
            maxLength={20} placeholder="seu.nome" autoCapitalize="none" autoComplete="off" spellCheck={false} aria-label="Nome de usuário" />
        </label>
        {erro && <p className="galera-erro" role="alert">{erro}</p>}
        <div className="galera-acoes">
          <button type="button" className="btn btn-principal" onClick={salvar}>Salvar</button>
          {onFechar && <button type="button" className="btn" onClick={onFechar}>Cancelar</button>}
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

// ---------- post ----------
export function CartaoPost({ post, curtido, onCurtir, onApagado, aberto = false }: {
  post: Post;
  curtido: boolean;
  onCurtir(postId: string, curtir: boolean): void;
  onApagado?(id: string): void;
  aberto?: boolean;
}) {
  const conta = useConta();
  const meu = conta.usuario?.id ?? null;
  const [verComentarios, setVerComentarios] = useState(aberto);
  const [denuncia, setDenuncia] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const dono = meu === post.user_id;

  const compartilhar = async () => {
    const url = `${location.origin}${linkPost(post.id)}`;
    evento("flagra_compartilhar");
    try {
      if (navigator.share) await navigator.share({ title: `Flagra de @${post.usuario}`, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
      }
    } catch {}
  };

  return (
    <article className="flagra-post">
      <header className="flagra-post__cab">
        <Link prefetch={false} href={linkPerfil(post.usuario ?? "")} className="flagra-post__autor">
          <Avatar usuario={post.usuario} />
          <b>@{post.usuario}</b>
        </Link>
        <time dateTime={post.criado_em} className="dica">{tempoRelativo(post.criado_em)}</time>
        {post.status !== "aprovado" && (
          <span className={`galera-status galera-status--${post.status}`}>{post.status === "pendente" ? "Em análise" : "Recusado"}</span>
        )}
      </header>
      {post.status === "recusado" ? (
        <div className="flagra-post__recusado">
          <X size={28} aria-hidden />
          <p>Este post não foi aprovado{post.motivo ? `: ${post.motivo}` : "."}</p>
        </div>
      ) : (
        <Link prefetch={false} href={linkPost(post.id)} className="flagra-post__foto" aria-label={`Abrir post de @${post.usuario}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={urlFotoPost(post)} alt={post.legenda ? `Print do jogo: ${post.legenda}` : `Print do jogo postado por @${post.usuario}`} loading="lazy" decoding="async" />
        </Link>
      )}
      {post.status === "aprovado" && (
        <div className="flagra-post__acoes">
          <button type="button" className={`flagra-acao${curtido ? " flagra-acao--on" : ""}`} aria-pressed={curtido}
            aria-label={curtido ? "Descurtir" : "Curtir"} onClick={() => onCurtir(post.id, !curtido)}>
            <Heart size={22} fill={curtido ? "currentColor" : "none"} aria-hidden /> {post.curtidas > 0 && n(post.curtidas)}
          </button>
          <button type="button" className="flagra-acao" aria-expanded={verComentarios} onClick={() => setVerComentarios((v) => !v)}>
            <MessageCircle size={22} aria-hidden /> {post.comentarios > 0 && n(post.comentarios)}
            <span className="sr-only">comentários</span>
          </button>
          <button type="button" className="flagra-acao" onClick={compartilhar} aria-label="Compartilhar">
            <Share2 size={20} aria-hidden /> {copiado && <small>Link copiado</small>}
          </button>
          <span className="flagra-post__direita">
            {dono ? (
              confirmar ? (
                <>
                  <button type="button" className="btn btn-perigo" onClick={async () => { await apagarPost(post).catch(() => {}); onApagado?.(post.id); }}>Apagar</button>
                  <button type="button" className="btn" onClick={() => setConfirmar(false)}>Cancelar</button>
                </>
              ) : (
                <button type="button" className="btn-icone" aria-label="Apagar post" onClick={() => setConfirmar(true)}><Trash2 size={18} /></button>
              )
            ) : (
              meu && <button type="button" className="btn-icone" aria-label="Denunciar post" onClick={() => setDenuncia((d) => !d)}><Flag size={18} /></button>
            )}
          </span>
        </div>
      )}
      {dono && post.status !== "aprovado" && (
        <div className="flagra-post__acoes">
          <span className="flagra-post__direita">
            {confirmar ? (
              <>
                <button type="button" className="btn btn-perigo" onClick={async () => { await apagarPost(post).catch(() => {}); onApagado?.(post.id); }}>Apagar</button>
                <button type="button" className="btn" onClick={() => setConfirmar(false)}>Cancelar</button>
              </>
            ) : (
              <button type="button" className="btn-icone" aria-label="Apagar post" onClick={() => setConfirmar(true)}><Trash2 size={18} /></button>
            )}
          </span>
        </div>
      )}
      {denuncia && meu && <Denunciar meu={meu} tipo="post" alvo={post.id} onFeito={() => setDenuncia(false)} />}
      {post.legenda && (
        <p className="flagra-post__legenda">
          <Link prefetch={false} href={linkPerfil(post.usuario ?? "")}><b>@{post.usuario}</b></Link> {post.legenda}
        </p>
      )}
      {verComentarios && post.status === "aprovado" && <Comentarios post={post} />}
    </article>
  );
}

export function Denunciar({ meu, tipo, alvo, onFeito }: { meu: string; tipo: "post" | "comentario" | "perfil"; alvo: string; onFeito(): void }) {
  const [motivo, setMotivo] = useState("");
  const [ok, setOk] = useState(false);
  if (ok) return <p className="dica flagra-denuncia">Obrigado. A equipe vai olhar.</p>;
  return (
    <div className="flagra-denuncia">
      <label>
        <span className="galera-rotulo">O que está errado?</span>
        <input className="galera-input" value={motivo} maxLength={300} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: foto da vida real, ofensa, spoiler…" />
      </label>
      <div className="galera-acoes">
        <button type="button" className="btn btn-principal" onClick={async () => { await denunciar(meu, tipo, alvo, motivo).catch(() => {}); evento("flagra_denuncia", { tipo }); setOk(true); setTimeout(onFeito, 1500); }}>
          Denunciar
        </button>
        <button type="button" className="btn" onClick={onFeito}>Cancelar</button>
      </div>
    </div>
  );
}

function Comentarios({ post }: { post: Post }) {
  const conta = useConta();
  const meu = conta.usuario?.id ?? null;
  const [lista, setLista] = useState<Comentario[] | null>(null);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [denunciando, setDenunciando] = useState<string | null>(null);
  const recarregar = () => comentariosDe(post.id).then(setLista).catch(() => setLista([]));
  useEffect(() => {
    recarregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.id]);

  const enviar = async () => {
    if (!meu || !texto.trim()) return;
    setEnviando(true);
    try {
      await comentar(meu, post.id, texto);
      evento("flagra_comentario");
      setTexto("");
      setErro(null);
      await recarregar();
    } catch (e) {
      setErro((e as Error).message === "limite" ? "Você comentou demais hoje ou não pode comentar." : "Não deu para comentar agora.");
    }
    setEnviando(false);
  };

  return (
    <div className="flagra-coment">
      {lista === null ? (
        <p className="dica">Carregando comentários…</p>
      ) : lista.length === 0 ? (
        <p className="dica">Ninguém comentou ainda.</p>
      ) : (
        <ul>
          {lista.map((c) => (
            <li key={c.id}>
              <p>
                <Link prefetch={false} href={linkPerfil(c.usuario ?? "")}><b>@{c.usuario}</b></Link> {c.texto}{" "}
                <small className="dica">{tempoRelativo(c.criado_em)}</small>
              </p>
              {meu && (meu === c.user_id || meu === post.user_id) ? (
                <button type="button" className="flagra-mini" onClick={async () => { await apagarComentario(c.id).catch(() => {}); recarregar(); }}>Apagar</button>
              ) : (
                meu && <button type="button" className="flagra-mini" onClick={() => setDenunciando(c.id)}>Denunciar</button>
              )}
              {denunciando === c.id && meu && <Denunciar meu={meu} tipo="comentario" alvo={c.id} onFeito={() => setDenunciando(null)} />}
            </li>
          ))}
        </ul>
      )}
      {meu ? (
        <PrecisaPerfil motivo="para comentar.">
          <form className="flagra-coment__form" onSubmit={(e) => { e.preventDefault(); enviar(); }}>
            <input className="galera-input" value={texto} maxLength={300} onChange={(e) => setTexto(e.target.value)} placeholder="Comente algo legal…" aria-label="Comentário" />
            <button type="submit" className="btn btn-principal" disabled={enviando || !texto.trim()} aria-label="Enviar comentário"><Send size={18} aria-hidden /></button>
          </form>
        </PrecisaPerfil>
      ) : (
        loginDisponivel() && (
          <button type="button" className="flagra-mini" onClick={() => entrarComGoogle()}>Entre para comentar</button>
        )
      )}
      {erro && <p className="galera-erro" role="alert">{erro}</p>}
    </div>
  );
}

// ---------- publicar ----------
export function PublicarPost({ onFechar, onEnviado }: { onFechar(): void; onEnviado(): void }) {
  return (
    <PrecisaPerfil motivo="para postar no Flagra. Seu post sai com o seu @." onFechar={onFechar}>
      <FormPost onFechar={onFechar} onEnviado={onEnviado} />
    </PrecisaPerfil>
  );
}

function FormPost({ onFechar, onEnviado }: { onFechar(): void; onEnviado(): void }) {
  const conta = useConta();
  const uid = conta.usuario!.id;
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [legenda, setLegenda] = useState("");
  const [aceito, setAceito] = useState(false);
  const [lendo, setLendo] = useState(false);
  const [estado, setEstado] = useState<"" | "enviando" | "ok" | "erro" | "limite" | "configurando" | "bloqueado">("");
  const urlAnterior = useRef<string | null>(null);
  useEffect(() => () => { if (urlAnterior.current) URL.revokeObjectURL(urlAnterior.current); }, []);

  if (estado === "ok") {
    return (
      <div className="flagra-caixa galera-form--ok">
        <h3>Post enviado para análise</h3>
        <p>Assim que aprovarmos, ele aparece no feed e no seu perfil. Você vê o resultado nas notificações.</p>
        <button type="button" className="btn btn-principal" onClick={onEnviado}>Fechar</button>
      </div>
    );
  }

  const escolher = async (f: File | undefined) => {
    if (!f || !f.type.startsWith("image/")) return;
    setLendo(true);
    try {
      const blob = await comprimir(f);
      if (urlAnterior.current) URL.revokeObjectURL(urlAnterior.current);
      const url = URL.createObjectURL(blob);
      urlAnterior.current = url;
      setFoto({ blob, url });
      setEstado("");
    } catch {
      setEstado("erro");
    }
    setLendo(false);
  };
  const pronto = !!foto && aceito && estado !== "enviando";
  const enviar = async () => {
    if (!pronto || !foto) return;
    setEstado("enviando");
    try {
      await publicarPost(uid, foto.blob, legenda);
      evento("flagra_post_enviado", { legenda: legenda.trim().length > 0 });
      setEstado("ok");
    } catch (e) {
      const m = (e as Error).message;
      setEstado(m === "limite" || m === "configurando" || m === "bloqueado" ? m : "erro");
    }
  };

  return (
    <div className="flagra-caixa">
      <div className="galera-form__cab">
        <h3>Novo post</h3>
        <button type="button" className="btn-icone" onClick={onFechar} aria-label="Fechar"><X size={18} /></button>
      </div>
      <label className={`galera-upload${foto ? " tem" : ""}`}>
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={foto.url} alt="Prévia do print" />
        ) : (
          <span>
            <ImagePlus size={28} aria-hidden />
            <b>{lendo ? "Preparando a imagem…" : "Escolher print do jogo"}</b>
            <small>Modo foto, celular do personagem ou captura do console</small>
          </span>
        )}
        <input type="file" accept="image/*" onChange={(e) => escolher(e.target.files?.[0])} aria-label="Escolher print do jogo" />
      </label>
      <label>
        <span className="galera-rotulo">Legenda (opcional)</span>
        <textarea className="galera-input flagra-legenda" value={legenda} maxLength={500} rows={3} onChange={(e) => setLegenda(e.target.value)}
          placeholder="Onde foi, o que estava rolando, dica para achar o lugar…" />
        <small className="dica">{legenda.length}/500</small>
      </label>
      <label className="galera-aceite">
        <input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} />
        <span>O print é meu, é do jogo e segue as <Link prefetch={false} href="/regras-da-comunidade" target="_blank">regras da comunidade</Link>.</span>
      </label>
      {estado === "configurando" && <p className="galera-erro" role="alert">O envio de prints está sendo ligado. Tente de novo em breve.</p>}
      {estado === "limite" && <p className="galera-erro" role="alert">Você chegou ao limite de 10 posts por dia. Volte amanhã.</p>}
      {estado === "bloqueado" && <p className="galera-erro" role="alert">Sua conta não pode postar.</p>}
      {estado === "erro" && <p className="galera-erro" role="alert">Não deu para enviar. Confira a imagem e tente de novo.</p>}
      <div className="galera-acoes">
        <button type="button" className="btn btn-principal" disabled={!pronto} onClick={enviar}>
          {estado === "enviando" ? "Enviando…" : "Enviar para análise"}
        </button>
        <button type="button" className="btn" onClick={onFechar}>Cancelar</button>
      </div>
      <p className="dica">Todo post passa por uma pessoa da equipe antes de aparecer.</p>
    </div>
  );
}

/** Curtir com atualização otimista: devolve [curtidos, alternar] */
export function useCurtidas(posts: Post[], setPosts: (f: (p: Post[]) => Post[]) => void, iniciais: Set<string>) {
  const conta = useConta();
  const meu = conta.usuario?.id ?? null;
  const [curtidos, setCurtidos] = useState<Set<string>>(iniciais);
  useEffect(() => setCurtidos(iniciais), [iniciais]);
  const alternar = async (id: string, sim: boolean) => {
    if (!meu) return entrarComGoogle();
    const muda = (d: number) => setPosts((ps) => ps.map((p) => (p.id === id ? { ...p, curtidas: Math.max(0, p.curtidas + d) } : p)));
    setCurtidos((s) => { const c = new Set(s); if (sim) c.add(id); else c.delete(id); return c; });
    muda(sim ? 1 : -1);
    try {
      if (sim) await curtir(meu, id);
      else await descurtir(meu, id);
      if (sim) evento("flagra_curtida");
    } catch {
      setCurtidos((s) => { const c = new Set(s); if (sim) c.delete(id); else c.add(id); return c; });
      muda(sim ? -1 : 1);
    }
  };
  void posts;
  return [curtidos, alternar] as const;
}
