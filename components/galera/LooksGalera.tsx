"use client";
// Looks da galera: prints do jogo com as peças marcadas pelos próprios jogadores, publicados após aprovação.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Camera, Clock, ImagePlus, LogIn, Map as IconeMapa, Plus, Search, Shirt, Trash2, X } from "lucide-react";
import { entrarComGoogle, loginDisponivel, useConta } from "@/lib/nuvem";
import { evento } from "@/lib/eventos";
import { useOutfit } from "@/lib/outfit";
import { formatarNumero, normalizar } from "@/lib/texto";
import { midia } from "@/lib/site";
import { carregarPecas, lojasParaComprar, type Catalogo, type PecaCliente } from "@/lib/pecas-cliente";
import {
  apagarLook, comprimir, criarPerfil, enviarLook, looksAprovados, meuPerfil, meusLooks, urlFotoLook, USUARIO_VALIDO,
  type LookGalera,
} from "@/lib/galera";
import { BotaoLook } from "@/components/roupas/BotaoLook";

const $ = (n: number) => `$${formatarNumero(n)}`;
const QUEM = { J: "Jason", L: "Lucia" } as const;
const POR_PAGINA = 24;

function FotoPeca({ p, tam = 44 }: { p: PecaCliente; tam?: number }) {
  return p.foto ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={midia(`/pecas/${p.foto}.webp`)} alt="" width={tam} height={tam} loading="lazy" decoding="async" />
  ) : (
    <span className="galera-sem-foto" style={{ width: tam, height: tam }}><Shirt size={18} aria-hidden /></span>
  );
}

export function LooksGalera() {
  const conta = useConta();
  const [looks, setLooks] = useState<LookGalera[] | null>(null);
  const [pagina, setPagina] = useState(0);
  const [mais, setMais] = useState(false);
  const [cat, setCat] = useState<Catalogo | null>(null);
  const [aberto, setAberto] = useState<LookGalera | null>(null);
  const [publicando, setPublicando] = useState(false);
  const [meus, setMeus] = useState<LookGalera[] | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const uid = conta.usuario?.id ?? null;

  useEffect(() => {
    if (!loginDisponivel()) return setLooks([]);
    looksAprovados(pagina, POR_PAGINA)
      .then((l) => {
        setLooks((a) => (pagina === 0 ? l : [...(a ?? []), ...l]));
        setMais(l.length === POR_PAGINA);
      })
      .catch(() => setLooks((a) => a ?? []));
  }, [pagina]);
  useEffect(() => {
    if (looks?.length || publicando) carregarPecas().then(setCat).catch(() => {});
  }, [looks, publicando]);
  const recarregarMeus = useCallback(() => {
    if (uid) meusLooks(uid).then(setMeus).catch(() => setMeus([]));
    else setMeus(null);
  }, [uid]);
  useEffect(recarregarMeus, [recarregarMeus]);

  const abrir = (l: LookGalera) => {
    setAberto(l);
    evento("galera_look_aberto");
    requestAnimationFrame(() => dialogo.current?.showModal());
  };

  return (
    <section className="galera" aria-labelledby="galera-titulo">
      <div className="galera__topo">
        <div>
          <h2 id="galera-titulo">Looks da galera</h2>
          <p>Prints do jogo com as peças marcadas por quem montou. Gostou? Carregue no montador e veja o preço e a rota das lojas.</p>
        </div>
        {!publicando && loginDisponivel() && (
          <button type="button" className="btn btn-principal" onClick={() => { setPublicando(true); evento("galera_publicar_aberto"); }}>
            <Camera size={18} aria-hidden /> Publicar meu look
          </button>
        )}
      </div>

      {publicando && (
        <PublicarLook
          cat={cat}
          onFechar={() => setPublicando(false)}
          onEnviado={() => {
            setPublicando(false);
            recarregarMeus();
          }}
        />
      )}

      {meus && meus.length > 0 && <MeusLooks looks={meus} cat={cat} onApagado={recarregarMeus} onAbrir={abrir} />}

      {looks === null ? (
        <p className="dica">Carregando looks…</p>
      ) : looks.length === 0 ? (
        <div className="galera-vazio">
          <ImagePlus size={28} aria-hidden />
          <p><b>Ainda não tem look publicado.</b> Tire um print do seu personagem no jogo e seja o primeiro.</p>
        </div>
      ) : (
        <>
          <ul className="galera-grade">
            {looks.map((l) => {
              const pecas = cat ? l.pecas.map((s) => cat.porSlug.get(s)).filter((p): p is PecaCliente => !!p) : [];
              return (
                <li key={l.id}>
                  <button type="button" className="galera-cartao" onClick={() => abrir(l)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={urlFotoLook(l)} alt="" loading="lazy" decoding="async" width={400} height={225} />
                    <span className="galera-cartao__txt">
                      <b>{l.titulo}</b>
                      <small>@{l.usuario} · {QUEM[l.quem]}</small>
                      <small>
                        {l.pecas.length} {l.pecas.length === 1 ? "peça" : "peças"}
                        {cat && <> · <span className="galera-valor">{$(pecas.reduce((s, p) => s + (p.preco ?? 0), 0))}</span></>}
                      </small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {mais && (
            <button type="button" className="btn" onClick={() => setPagina((p) => p + 1)}>Ver mais looks</button>
          )}
        </>
      )}

      <dialog ref={dialogo} className="galera-dialogo" onClose={() => setAberto(null)} aria-label={aberto?.titulo ?? "Look"}>
        {aberto && <DetalheLook look={aberto} cat={cat} onFechar={() => dialogo.current?.close()} />}
      </dialog>
    </section>
  );
}

function DetalheLook({ look, cat, onFechar }: { look: LookGalera; cat: Catalogo | null; onFechar(): void }) {
  const pecas = cat ? look.pecas.map((s) => cat.porSlug.get(s)).filter((p): p is PecaCliente => !!p) : [];
  const compra = cat ? lojasParaComprar(pecas, cat.lojas, look.titulo) : null;
  return (
    <div className="galera-detalhe">
      <button type="button" className="galera-fechar" onClick={onFechar} aria-label="Fechar"><X size={20} /></button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="galera-detalhe__foto" src={urlFotoLook(look)} alt={`Print do look ${look.titulo}`} />
      <div className="galera-detalhe__info">
        <h3>{look.titulo}</h3>
        <p className="dica">@{look.usuario} · {QUEM[look.quem]}{look.status !== "aprovado" && ` · ${look.status === "pendente" ? "em análise" : "recusado"}`}</p>
        {!cat ? (
          <p className="dica">Carregando peças…</p>
        ) : (
          <>
            <ul className="galera-pecas">
              {pecas.map((p) => (
                <li key={p.slug}>
                  <FotoPeca p={p} />
                  <span><b>{p.nome}</b><small>{p.tipo}</small></span>
                  <span className="galera-valor">{p.preco != null ? $(p.preco) : "—"}</span>
                </li>
              ))}
            </ul>
            <p className="galera-total">
              <span>Total</span> <b>{$(compra!.total)}</b>
              <small>{compra!.paradas.length} {compra!.paradas.length === 1 ? "loja" : "lojas"}</small>
            </p>
            <div className="galera-acoes">
              {look.status === "aprovado" && <BotaoLook nome={look.titulo} pecas={pecas.map((p) => p.slug)} naPaginaOutfit />}
              {compra!.href && (
                <Link prefetch={false} className="btn" href={compra!.href}>
                  <IconeMapa size={18} aria-hidden /> Rota das lojas
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function MeusLooks({ looks, cat, onApagado, onAbrir }: { looks: LookGalera[]; cat: Catalogo | null; onApagado(): void; onAbrir(l: LookGalera): void }) {
  const [apagando, setApagando] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState<string | null>(null);
  void cat;
  return (
    <details className="galera-meus" open={looks.some((l) => l.status === "pendente")}>
      <summary>Meus looks ({looks.length})</summary>
      <ul>
        {looks.map((l) => (
          <li key={l.id}>
            <button type="button" className="galera-meus__abrir" onClick={() => onAbrir(l)}>
              {l.status !== "recusado" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urlFotoLook(l)} alt="" width={96} height={54} loading="lazy" />
              ) : (
                <span className="galera-sem-foto galera-meus__sem"><X size={18} aria-hidden /></span>
              )}
              <span>
                <b>{l.titulo}</b>
                <small className={`galera-status galera-status--${l.status}`}>
                  {l.status === "pendente" ? <><Clock size={12} aria-hidden /> Em análise</> : l.status === "aprovado" ? "Publicado" : "Recusado"}
                </small>
                {l.motivo && <small>Motivo: {l.motivo}</small>}
              </span>
            </button>
            {confirmar === l.id ? (
              <span className="galera-meus__conf">
                <button type="button" className="btn btn-perigo" disabled={apagando === l.id}
                  onClick={async () => { setApagando(l.id); await apagarLook(l).catch(() => {}); setApagando(null); setConfirmar(null); onApagado(); }}>
                  Apagar
                </button>
                <button type="button" className="btn" onClick={() => setConfirmar(null)}>Cancelar</button>
              </span>
            ) : (
              <button type="button" className="btn-icone" aria-label={`Apagar ${l.titulo}`} onClick={() => setConfirmar(l.id)}>
                <Trash2 size={18} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

function PublicarLook({ cat, onFechar, onEnviado }: { cat: Catalogo | null; onFechar(): void; onEnviado(): void }) {
  const conta = useConta();
  const uid = conta.usuario?.id ?? null;
  const [perfil, setPerfil] = useState<{ usuario: string; bloqueado: boolean } | null | undefined>(undefined);
  const [nomeUsuario, setNomeUsuario] = useState("");
  const [erroUsuario, setErroUsuario] = useState<string | null>(null);
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [lendo, setLendo] = useState(false);
  const [quem, setQuem] = useState<"J" | "L">("J");
  const [titulo, setTitulo] = useState("");
  const [pecas, setPecas] = useState<string[]>([]);
  const [busca, setBusca] = useState("");
  const [aceito, setAceito] = useState(false);
  const [estado, setEstado] = useState<"" | "enviando" | "ok" | "erro" | "limite" | "configurando" | "bloqueado">("");
  const outfitAtual = useOutfit();

  useEffect(() => {
    if (!uid) return setPerfil(undefined);
    meuPerfil(uid).then(setPerfil).catch(() => setPerfil(null));
  }, [uid]);
  useEffect(() => () => { if (foto) URL.revokeObjectURL(foto.url); }, [foto]);

  const escolhidas = useMemo(() => (cat ? pecas.map((s) => cat.porSlug.get(s)).filter((p): p is PecaCliente => !!p) : []), [cat, pecas]);
  const compra = cat ? lojasParaComprar(escolhidas, cat.lojas, titulo || "Look") : null;
  const resultados = useMemo(() => {
    const t = normalizar(busca.trim());
    if (!cat || t.length < 2) return [];
    return cat.itens.filter((i) => (!i.quem || i.quem === quem) && !pecas.includes(i.slug) && normalizar(`${i.nome} ${i.tipo}`).includes(t)).slice(0, 30);
  }, [cat, busca, quem, pecas]);

  if (!loginDisponivel()) return null;

  if (!conta.usuario) {
    return (
      <div className="galera-form">
        <p><b>Entre com sua conta Google para publicar.</b> Assim o look fica no seu nome e você acompanha a análise.</p>
        <div className="galera-acoes">
          <button type="button" className="btn btn-principal" onClick={() => entrarComGoogle()}><LogIn size={18} aria-hidden /> Entrar com Google</button>
          <button type="button" className="btn" onClick={onFechar}>Agora não</button>
        </div>
      </div>
    );
  }
  if (perfil === undefined) return <div className="galera-form"><p className="dica">Carregando…</p></div>;
  if (perfil?.bloqueado) return <div className="galera-form"><p>Sua conta não pode publicar looks. Fale com a gente pela página de contato.</p></div>;

  if (!perfil) {
    const salvar = async () => {
      const u = nomeUsuario.trim().toLowerCase();
      if (!USUARIO_VALIDO.test(u)) return setErroUsuario("Use de 3 a 20 letras minúsculas, números, ponto ou _.");
      const r = await criarPerfil(uid!, u);
      if (r === "usado") return setErroUsuario("Esse nome já tem dono. Tente outro.");
      if (r === "erro") return setErroUsuario("Não deu para salvar agora. Tente de novo.");
      evento("galera_perfil_criado");
      setPerfil({ usuario: u, bloqueado: false });
    };
    return (
      <div className="galera-form">
        <h3>Escolha seu nome de usuário</h3>
        <p className="dica">Aparece nos seus looks (e, em breve, no seu perfil). Não dá para trocar depois, então capriche.</p>
        <label className="galera-campo">
          <span>@</span>
          <input value={nomeUsuario} onChange={(e) => { setNomeUsuario(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, "")); setErroUsuario(null); }}
            maxLength={20} placeholder="seu.nome" autoCapitalize="none" autoComplete="off" spellCheck={false} id="galera-usuario" />
        </label>
        {erroUsuario && <p className="galera-erro" role="alert">{erroUsuario}</p>}
        <div className="galera-acoes">
          <button type="button" className="btn btn-principal" onClick={salvar}>Salvar nome</button>
          <button type="button" className="btn" onClick={onFechar}>Cancelar</button>
        </div>
      </div>
    );
  }

  if (estado === "ok") {
    return (
      <div className="galera-form galera-form--ok">
        <h3>Look enviado para análise</h3>
        <p>Assim que aprovarmos, ele aparece aqui para todo mundo. Acompanhe em “Meus looks”.</p>
        <button type="button" className="btn btn-principal" onClick={onEnviado}>Fechar</button>
      </div>
    );
  }

  const escolherFoto = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return;
    setLendo(true);
    try {
      const blob = await comprimir(f);
      setFoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setEstado("erro");
    }
    setLendo(false);
  };
  const usarOutfit = () => {
    if (!cat) return;
    const ok = outfitAtual.pecas.filter((s) => cat.porSlug.has(s));
    setPecas((a) => [...new Set([...a, ...ok])].slice(0, 20));
    const exclusiva = ok.map((s) => cat.porSlug.get(s)!).find((p) => p.quem);
    if (exclusiva?.quem) setQuem(exclusiva.quem);
  };
  const pronto = !!foto && titulo.trim().length >= 3 && pecas.length > 0 && aceito && estado !== "enviando";
  const enviar = async () => {
    if (!pronto || !foto) return;
    setEstado("enviando");
    try {
      await enviarLook(uid!, foto.blob, { titulo: titulo.trim(), quem, pecas });
      evento("galera_look_enviado", { pecas: pecas.length });
      setEstado("ok");
    } catch (e) {
      const m = (e as Error).message;
      setEstado(m === "limite" || m === "configurando" || m === "bloqueado" ? m : "erro");
    }
  };

  return (
    <div className="galera-form">
      <div className="galera-form__cab">
        <h3>Publicar meu look</h3>
        <button type="button" className="galera-fechar" onClick={onFechar} aria-label="Fechar"><X size={20} /></button>
      </div>
      <div className="galera-form__grade">
        <div>
          <label className={`galera-upload ${foto ? "tem" : ""}`}>
            {foto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={foto.url} alt="Prévia do print" />
            ) : (
              <span><ImagePlus size={28} aria-hidden /><b>{lendo ? "Lendo o print…" : "Escolher print do jogo"}</b><small>Foto do seu personagem com o look. JPG, PNG ou WEBP.</small></span>
            )}
            <input type="file" accept="image/*" id="galera-foto" onChange={(e) => escolherFoto(e.target.files?.[0])} />
          </label>
          {foto && <small className="dica">Toque na imagem para trocar.</small>}

          <div className="galera-quem" role="radiogroup" aria-label="Personagem">
            {(["J", "L"] as const).map((q) => (
              <button key={q} type="button" role="radio" aria-checked={quem === q} className={`chip ${quem === q ? "ativo" : ""}`} onClick={() => setQuem(q)}>{QUEM[q]}</button>
            ))}
          </div>
          <label className="galera-rotulo" htmlFor="galera-titulo-campo">Título do look</label>
          <input id="galera-titulo-campo" className="galera-input" value={titulo} maxLength={60} placeholder="Ex.: Rolê em Vice Beach" onChange={(e) => setTitulo(e.target.value)} />
        </div>

        <div>
          <span className="galera-rotulo">Peças do print ({pecas.length}/20)</span>
          {outfitAtual.pecas.length > 0 && (
            <button type="button" className="btn galera-usar-outfit" onClick={usarOutfit} disabled={!cat}>
              <Shirt size={16} aria-hidden /> Usar as peças do meu outfit ({outfitAtual.pecas.length})
            </button>
          )}
          <label className="galera-busca">
            <Search size={16} aria-hidden />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={cat ? "Buscar peça: camisa havaiana, tênis…" : "Carregando catálogo…"} disabled={!cat} id="galera-busca" />
          </label>
          {resultados.length > 0 && (
            <ul className="galera-resultados">
              {resultados.map((p) => (
                <li key={p.slug}>
                  <button type="button" disabled={pecas.length >= 20} onClick={() => { setPecas((a) => [...a, p.slug]); setBusca(""); }}>
                    <FotoPeca p={p} tam={36} />
                    <span><b>{p.nome}</b><small>{p.tipo}{p.preco != null ? ` · ${$(p.preco)}` : ""}</small></span>
                    <Plus size={16} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {escolhidas.length > 0 && (
            <ul className="galera-pecas galera-pecas--edit">
              {escolhidas.map((p) => (
                <li key={p.slug}>
                  <FotoPeca p={p} />
                  <span><b>{p.nome}</b><small>{p.tipo}</small></span>
                  <span className="galera-valor">{p.preco != null ? $(p.preco) : "—"}</span>
                  <button type="button" className="btn-icone" aria-label={`Tirar ${p.nome}`} onClick={() => setPecas((a) => a.filter((s) => s !== p.slug))}><X size={16} /></button>
                </li>
              ))}
            </ul>
          )}
          {compra && escolhidas.length > 0 && (
            <p className="galera-total"><span>Total</span> <b>{$(compra.total)}</b><small>{compra.paradas.length} {compra.paradas.length === 1 ? "loja" : "lojas"}</small></p>
          )}
        </div>
      </div>

      <label className="galera-aceite">
        <input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} id="galera-aceite" />
        <span>O print é meu, tirado no jogo, e segue as <Link prefetch={false} href="/regras-da-comunidade" target="_blank">regras da comunidade</Link>. Ele passa por análise antes de aparecer.</span>
      </label>
      {estado && estado !== "enviando" && (
        <p className="galera-erro" role="alert">
          {estado === "limite" ? "Você chegou ao limite de 10 looks por dia. Tente amanhã." :
            estado === "configurando" ? "O envio de prints está sendo ligado. Tente de novo em breve." :
            estado === "bloqueado" ? "Sua conta não pode publicar looks." : "Não deu para enviar agora. Tente de novo."}
        </p>
      )}
      <div className="galera-acoes">
        <button type="button" className="btn btn-principal" disabled={!pronto} onClick={enviar}>
          {estado === "enviando" ? "Enviando…" : "Enviar para análise"}
        </button>
        <span className="dica">Publicando como @{perfil.usuario}</span>
      </div>
    </div>
  );
}
