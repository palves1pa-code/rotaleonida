"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, ExternalLink, Lock, Navigation, NotebookPen, Route, RouteOff, Share2, Star, X } from "lucide-react";
import { passe, useBloqueado } from "@/lib/passe";
import { NOTA_MAX, notas, useNotas } from "@/lib/notas";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import type { Missao } from "@/lib/missoes-cliente";
import { urlFotoRaro, useFichaRaro } from "@/lib/raros";
import { LojaArmas } from "./LojaArmas";
import { LojaRoupas } from "./LojaRoupas";
import { localPonto, nomeCondado, tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { BotaoMeta } from "./painel/MetaDoDia";
import { urlFoto } from "@/lib/site";
import { IconeCategoria } from "./IconeCategoria";
import { useIdioma, useT } from "@/lib/idioma";

interface Props {
  ponto: PontoCliente;
  achado: boolean;
  onFechar(): void;
  onAlternarAchado(): void;
  /** Missões que acontecem aqui (já filtradas pelo anti-spoiler) */
  missoes?: Missao[];
  onAbrirMissao?(id: string): void;
  favorito?: boolean;
  onAlternarFavorito?(): void;
  /** Está na "Minha rota" (recurso do Passe) */
  naRota?: boolean;
  onAlternarRota?(): void;
  /** Abre o formulário "Algo errado aqui?" */
  onReportar?(): void;
  /** Posição na categoria e navegação entre os itens dela */
  navegacao?: { posicao: number; total: number; faltam: number; onAnterior(): void; onProximo(): void; onMaisPerto: (() => void) | null };
}

/** Grupos em que "o mais perto que falta" faz sentido (coleções e atividades) */
// Sem o Passe: o que tem dentro dos containers SCOOP e quanto vale, e o valor de venda dos carros raros, ficam borrados
const PAGO_SCOOP = new Set(["Dentro", "Já acharam dentro", "Veículo", "Venda do veículo", "Arma", "Valor citado"]);
const PAGO_TODOS = new Set(["Valor de venda", "Código"]);
const FRASE_CONTEUDO = /conte[úu]do|encontr|cheio|dentro|\$/i;
const ocultar = (v: string) => v.replace(/[^\s]/g, "•").slice(0, 28);

const GRUPOS_CACA = new Set(["raros", "colecionaveis", "manobras", "crime", "diversao"]);

export function linkMapsReal(p: { realNome: string | null; realEndereco: string | null }) {
  const q = [p.realNome, p.realEndereco].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function CartaoPonto({ ponto: p, achado, onFechar, onAlternarAchado, missoes = [], onAbrirMissao, favorito = false, onAlternarFavorito, naRota = false, onAlternarRota, onReportar, navegacao }: Props) {
  const t = useT();
  const idioma = useIdioma();
  const cat = CATEGORIA_POR_ID[p.categoria];
  const [copiado, setCopiado] = useState(false);
  const raro = useFichaRaro(p.id);
  const bloqueado = useBloqueado();
  const ehScoop = p.id.startsWith("rv-sc-");
  const pago = (k: string) => bloqueado && (PAGO_TODOS.has(k) || (ehScoop && PAGO_SCOOP.has(k)));
  const ehCofre = p.categoria === "cofres";
  const motivoPago = ehScoop ? "scoop" : ehCofre ? "codigo" : "valor";
  // no texto do SCOOP, as frases sobre o conteúdo (o que acharam, quanto vale) também são do Passe
  const ondeFrases = raro?.onde ? (bloqueado && ehScoop ? raro.onde.split(/(?<=\.)\s+/) : [raro.onde]) : [];
  const ondeLivre = ondeFrases.filter((f) => !(bloqueado && ehScoop && FRASE_CONTEUDO.test(f))).join(" ");
  const ondeTemPago = ondeFrases.length > 0 && ondeLivre.length < (raro?.onde?.length ?? 0) - 1;
  const [ampliada, setAmpliada] = useState<{ src: string; tipo: string } | null>(null);
  const todasNotas = useNotas();
  const nota = todasNotas[p.id] ?? "";
  const [editandoNota, setEditandoNota] = useState(false);
  const [rascunho, setRascunho] = useState(nota);
  useEffect(() => {
    setEditandoNota(false);
    setRascunho(todasNotas[p.id] ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);
  const caca = GRUPOS_CACA.has(cat.grupo);
  const fotos = [
    p.fotoJogo && { tipo: t("No jogo"), src: urlFoto(`${p.id.replace(/^gtadb-/, "")},ig`) },
    p.fotoReal && { tipo: t("Na vida real"), src: urlFoto(`${p.id.replace(/^gtadb-/, "")},rl`) },
    ...Array.from({ length: raro?.fotos ?? 0 }, (_, i) => ({ tipo: t("Foto {n}", { n: i + 1 }), src: urlFotoRaro(p.id, i + 1) })),
  ].filter((f): f is { tipo: string; src: string } => !!f && !!f.src);

  async function compartilhar() {
    const url = `${window.location.origin}/?p=${p.slug}`;
    const dados = { title: `${tituloPonto(p, idioma)} · Rota Leonida`, url };
    if (navigator.share) {
      try {
        await navigator.share(dados);
        return;
      } catch {
        /* cancelado */
      }
    }
    await navigator.clipboard?.writeText(url);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <article className="cartao" aria-label={tituloPonto(p, idioma)}>
      <button className="icone-btn cartao-fechar" onClick={onFechar} aria-label={t("Fechar")}>
        <X size={20} />
      </button>

      <div className="cartao-cat">
        <IconeCategoria id={p.categoria} tamanho={14} />
        <span className="rotulo-placa">{t(cat.singular)}</span>
      </div>
      <h2>{tituloPonto(p, idioma)}</h2>
      <p className="cartao-local rotulo-placa">
        {[localPonto(p), nomeCondado(p.condado, idioma)].filter(Boolean).join(" · ")}
      </p>

      {(p.interior || p.demolido || p.fechado || p.naoConfirmado) && (
        <ul className="selos">
          {p.interior && <li className="selo-bom">{t("Dá para entrar")}</li>}
          {p.naoConfirmado && <li>{t("Identificação não confirmada")}</li>}
          {p.demolido && <li>{t("Demolido na vida real")}</li>}
          {p.fechado && <li>{t("Fechado na vida real")}</li>}
        </ul>
      )}

      {cat.oQueFazer && (
        <div className="o-que-fazer-bloco">
          <span className="rotulo-placa">{t("O que fazer aqui")}</span>
          <p>{t(cat.oQueFazer)}</p>
          {cat.fonteOQueFazer && (
            <a href={cat.fonteOQueFazer.url} target="_blank" rel="noopener noreferrer" className="fonte-link">
              {t("Fonte:")} {cat.fonteOQueFazer.titulo}
              {cat.fonteOQueFazer.url.includes("fandom.com") ? " (CC BY-SA)" : ""}
            </a>
          )}
        </div>
      )}

      {(p.categoria === "armas" || p.categoria === "penhores") && <LojaArmas id={p.id} nomePonto={p.nome} />}
      {(p.categoria === "roupas" || p.categoria === "barbearias" || p.categoria === "tatuagem") && (
        <LojaRoupas id={p.id} nomePonto={p.nome} />
      )}

      {raro && (
        <div className="cartao-real ficha-raro">
          <span className="rotulo-placa">{t("Onde encontrar")}</span>
          {raro.onde && (
            <span className="onde-raro">
              {ondeLivre}
              {ondeTemPago && (
                <>
                  {" "}
                  <span className="plano-borrado" aria-hidden>
                    {t("Conteúdo aleatório")}: •••••••• •••••• ••••••••
                  </span>
                </>
              )}
            </span>
          )}
          {raro.ficha.length > 0 && (
            <dl className="ficha-campos">
              {raro.ficha.map(([k, v]) => (
                <div key={k}>
                  <dt>{t(k)}</dt>
                  {pago(k) ? (
                    <dd className="ficha-paga">
                      <span className="plano-borrado" aria-hidden>
                        {ocultar(t(v))}
                      </span>
                    </dd>
                  ) : (
                    <dd>{t(v)}</dd>
                  )}
                </div>
              ))}
            </dl>
          )}
          {(ondeTemPago || raro.ficha.some(([k]) => pago(k))) && (
            <button className="chip chip-passe" onClick={() => passe.abrir(motivoPago)}>
              <Lock size={13} strokeWidth={2.5} aria-hidden /> {t(ehScoop ? "Ver o que tem dentro e quanto vale" : ehCofre ? "Ver o código do cofre" : "Ver quanto vale na venda")}
              <span className="passe-mini">Passe</span>
            </button>
          )}
          <a href={raro.link} target="_blank" rel="noopener noreferrer">
            {raro.fonte === "gtabase" ? t("Ver na GTABase") : t("Ver no Map Genie")} <ExternalLink size={12} aria-hidden />
          </a>
        </div>
      )}

      {missoes.length > 0 && (
        <div className="o-que-fazer-bloco">
          <span className="rotulo-placa">{t("Missões aqui")}</span>
          <ul className="missoes-aqui">
            {missoes.map((m) => (
              <li key={m.id}>
                <button onClick={() => onAbrirMissao?.(m.id)}>{m.titulo}</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fotos.length > 0 && (
        <div className="cartao-fotos">
          {fotos.map((f) => (
            <figure key={f.tipo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <button className="foto-btn" onClick={() => setAmpliada(f)} aria-label={t("Ampliar foto: {tipo}", { tipo: f.tipo.toLowerCase() })}>
                <img src={f.src} alt={`${tituloPonto(p, idioma)}: ${f.tipo.toLowerCase()}`} loading="lazy" />
              </button>
              <figcaption>{f.tipo}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {ampliada && (
        <div className="foto-ampliada" role="dialog" aria-label={t("Foto: {tipo}", { tipo: ampliada.tipo.toLowerCase() })} onClick={() => setAmpliada(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ampliada.src} alt={`${tituloPonto(p, idioma)}: ${ampliada.tipo.toLowerCase()}`} />
          <span className="rotulo-placa">{ampliada.tipo} · {t("toque para fechar")}</span>
        </div>
      )}

      {(p.realNome || p.realEndereco) && (
        <div className="cartao-real">
          <span className="rotulo-placa" title={t("Prédio ou lugar da Flórida que serviu de modelo para este local do jogo, identificado pela comunidade de mapeamento")}>
            {t("Inspirado na vida real (Flórida)")}
          </span>
          {p.realNome && <b>{p.realNome}</b>}
          {p.realEndereco && <span>{p.realEndereco}</span>}
          <a href={linkMapsReal(p)} target="_blank" rel="noopener noreferrer">
            {t("Ver no Google Maps")} <ExternalLink size={12} aria-hidden />
          </a>
        </div>
      )}

      <div className="cartao-acoes">
        <button className={`btn btn-principal btn-achado ${achado ? "feito" : ""}`} onClick={onAlternarAchado} aria-pressed={achado}>
          <Check size={18} aria-hidden />
          {achado ? t("Achado!") : t("Marcar como achado")}
        </button>
        {onAlternarFavorito && (
          <button
            className={`icone-btn btn-favorito ${favorito ? "ligado" : ""}`}
            onClick={onAlternarFavorito}
            aria-pressed={favorito}
            aria-label={favorito ? t("Remover dos favoritos") : t("Favoritar")}
          >
            <Star size={18} fill={favorito ? "currentColor" : "none"} />
          </button>
        )}
        {onAlternarRota && (
          <button
            className={`icone-btn btn-minha-rota ${naRota ? "ligado" : ""}`}
            onClick={onAlternarRota}
            aria-pressed={naRota}
            aria-label={naRota ? t("Tirar da minha rota") : t("Adicionar à minha rota")}
            title={naRota ? t("Tirar da minha rota") : t("Adicionar à minha rota")}
          >
            {naRota ? <RouteOff size={18} /> : <Route size={18} />}
          </button>
        )}
        <BotaoMeta ponto={p.id} texto={tituloPonto(p, idioma)} />
        <button className="icone-btn" onClick={compartilhar} aria-label={t("Compartilhar")}>
          <Share2 size={18} />
        </button>
      </div>
      {copiado && <p className="dica">{t("Link copiado!")}</p>}

      {navegacao && navegacao.total > 1 && (
        <div className="cartao-nav">
          <button className="icone-btn" onClick={navegacao.onAnterior} aria-label={t("Anterior")}>
            <ChevronLeft size={18} />
          </button>
          <span className="cartao-nav__pos">
            {navegacao.posicao} / {navegacao.total}
            {caca && <small> · {navegacao.faltam === 0 ? t("todos achados") : t("faltam {n}", { n: navegacao.faltam })}</small>}
          </span>
          <button className="icone-btn" onClick={navegacao.onProximo} aria-label={t("Próximo")}>
            <ChevronRight size={18} />
          </button>
          {caca && navegacao.onMaisPerto && (
            <button className="chip chip-mini cartao-nav__perto" onClick={navegacao.onMaisPerto}>
              <Navigation size={14} aria-hidden /> {t("Mais perto que falta")}
            </button>
          )}
        </div>
      )}

      <div className="cartao-nota">
        {editandoNota ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (notas.definir(p.id, rascunho)) setEditandoNota(false);
            }}
          >
            <textarea
              value={rascunho}
              onChange={(e) => setRascunho(e.target.value)}
              maxLength={NOTA_MAX}
              rows={3}
              autoFocus
              placeholder={t("Ex.: voltar à noite, precisa de carro rápido…")}
              aria-label={t("Nota pessoal")}
            />
            <div className="cartao-nota__acoes">
              <button className="chip chip-mini" type="submit">
                {t("Salvar nota")}
              </button>
              <button className="chip chip-mini" type="button" onClick={() => (setRascunho(nota), setEditandoNota(false))}>
                {t("Cancelar")}
              </button>
            </div>
          </form>
        ) : nota ? (
          <button className="cartao-nota__texto" onClick={() => setEditandoNota(true)} aria-label={t("Editar nota pessoal")}>
            <NotebookPen size={14} aria-hidden /> <span>{nota}</span>
          </button>
        ) : (
          <button className="cartao-sugerir" onClick={() => setEditandoNota(true)}>
            <NotebookPen size={14} aria-hidden /> {t("Adicionar nota pessoal")}
          </button>
        )}
      </div>
      {onReportar && (
        <p className="cartao-rodape">
          <button className="cartao-sugerir" onClick={onReportar}>{t("Algo errado aqui? Avise a gente")}</button>
        </p>
      )}
      {p.categoria === "armas" && (
        <p>
          <Link prefetch={false} href="/arsenal" className="chip chip-mini">
            {t("Monte seu arsenal (beta)")}
          </Link>
        </p>
      )}
      <p className="cartao-rodape">
        {p.temPagina && (
          <>
            <Link prefetch={false} href={`/local/${p.slug}`}>{t("Página do local")}</Link> ·{" "}
          </>
        )}
        {p.id.startsWith("rv-sc-") ? (
          <>
            {t("Fonte:")}{" "}
            <a href="https://www.gtabase.com/gta-6/map/?feature=scoop-container" target="_blank" rel="noopener noreferrer">
              GTABase
            </a>{" "}
            {t("(gtabase.com), traduzido e usado com autorização. Mapa base: gtadb.org (CC BY 4.0)")}
          </>
        ) : p.id.startsWith("rv-") ? (
          <>
            {t("Fonte:")}{" "}
            <a href="https://mapgenie.io/grand-theft-auto-6/maps/leonida" target="_blank" rel="noopener noreferrer">
              Map Genie
            </a>{" "}
            {t("(mapgenie.io), traduzido e usado com autorização. Mapa base: gtadb.org (CC BY 4.0)")}
          </>
        ) : p.id.startsWith("gf-") ? (
          <>
            {t("Fonte:")}{" "}
            <a href="https://gtafits.com/pt-br/items" target="_blank" rel="noopener noreferrer">
              GTAFits
            </a>{" "}
            {t("(gtafits.com), usado com autorização. Mapa base: gtadb.org (CC BY 4.0)")}
          </>
        ) : (
          <>
            {t("Fonte:")} <a href="https://map.gtadb.org" target="_blank" rel="noopener noreferrer">gtadb.org</a> (CC BY 4.0)
          </>
        )}
      </p>
    </article>
  );
}
