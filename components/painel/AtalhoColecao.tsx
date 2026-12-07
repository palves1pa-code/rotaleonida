"use client";
// Atalhos de colecionáveis (cartas e easter eggs): mostrar no mapa, rota das que faltam e,
// nas cartas, cada coleção expansível com as cartas dela.
import { useMemo } from "react";
import { Check, ChevronRight, Eye, Route, type LucideIcon } from "lucide-react";
import { tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { progresso } from "@/lib/progresso";
import type { CategoriaId } from "@/lib/tipos";
import { useIdioma, useT } from "@/lib/idioma";
import { agruparPorColecao } from "./PainelCategorias";

interface Props {
  titulo: string;
  sub: string;
  Icone: LucideIcon;
  categoria: CategoriaId;
  pontos: PontoCliente[];
  achados: ReadonlySet<string>;
  onMostrar(ids: CategoriaId[]): void;
  onRota(titulo: string, lista: PontoCliente[]): void;
  onSelecionar(id: string): void;
  /** Agrupa por coleção (cartas) */
  porColecao?: boolean;
  /** Agrupamento próprio (ex.: visuais únicos por tipo); o nome do grupo passa por t() */
  agrupar?: (lista: PontoCliente[]) => [string, PontoCliente[]][];
}

export function AtalhoColecao({ titulo, sub, Icone, categoria, pontos, achados, onMostrar, onRota, onSelecionar, porColecao, agrupar }: Props) {
  const t = useT();
  const idioma = useIdioma();
  const itens = useMemo(() => pontos.filter((p) => p.categoria === categoria), [pontos, categoria]);
  const colecoes = useMemo(() => (agrupar ? agrupar(itens) : porColecao ? agruparPorColecao(itens) : []), [itens, porColecao, agrupar]);
  if (!itens.length) return null;
  const achadas = itens.filter((p) => achados.has(p.id)).length;
  const faltam = itens.length - achadas;

  const linha = (p: PontoCliente) => (
    <li key={p.id} className="item-lista">
      <button
        className={`caixa ${achados.has(p.id) ? "marcada" : ""}`}
        onClick={() => progresso.definir(p.id, !achados.has(p.id))}
        aria-pressed={achados.has(p.id)}
        aria-label={t("Marcar {nome} como achado", { nome: tituloPonto(p, idioma) })}
      >
        {achados.has(p.id) && <Check size={14} strokeWidth={3} />}
      </button>
      <button className="item-nome" onClick={() => onSelecionar(p.id)}>
        <b>{tituloPonto(p, idioma)}</b>
        <small>{[...new Set([p.bairro, p.regiao].filter(Boolean))].join(", ") || "Leonida"}</small>
      </button>
    </li>
  );

  return (
    <details className="atalho atalho-colecao">
      <summary className="rl-feature">
        <span className="rl-feature__icon">
          <Icone size={22} strokeWidth={2.4} aria-hidden />
        </span>
        <span className="rl-feature__txt">
          <span className="rl-feature__title">{titulo}</span>
          <span className="rl-feature__sub">
            {sub} · {achadas}/{itens.length}
          </span>
        </span>
        <span className="rl-feature__palm menu-palm" aria-hidden />
      </summary>
      <div className="atalho-colecao__acoes">
        <button className="chip" onClick={() => onMostrar([categoria])}>
          <Eye size={14} aria-hidden /> {t("Ver no mapa ({n})", { n: itens.length })}
        </button>
        <button className="chip" disabled={faltam < 2} onClick={() => onRota(titulo, itens)}>
          <Route size={14} aria-hidden /> {t("Rota das que faltam ({n})", { n: faltam })}
        </button>
      </div>
      <div className="atalho-colecao__lista">
        {porColecao || agrupar ? (
          <>
            <p className="atalho-colecao__dica">
              {agrupar
                ? t("{n} coleções. Toque numa coleção para ver os itens e traçar a rota.", { n: colecoes.length })
                : t("{n} coleções. Toque numa coleção para ver as cartas dela.", { n: colecoes.length })}
            </p>
            {colecoes.map(([nome, lista]) => {
              const ok = lista.filter((p) => achados.has(p.id)).length;
              const resta = lista.length - ok;
              return (
                <details key={nome} className="colecao-grupo">
                  <summary>
                    <ChevronRight size={16} aria-hidden className="colecao-grupo__seta" />
                    <span className="colecao-grupo__rotulo">{t("Coleção")}</span>
                    <b>{agrupar ? t(nome) : nome}</b>
                    <small>
                      {ok}/{lista.length}
                    </small>
                  </summary>
                  {resta >= 2 && (
                    <button className="chip chip-mini colecao-grupo__rota" onClick={() => onRota(agrupar ? t(nome) : `${t("Coleção")} ${nome}`, lista)}>
                      <Route size={13} aria-hidden />{" "}
                      {agrupar ? t("Rota dos {n} que faltam", { n: resta }) : t("Rota das {n} cartas que faltam", { n: resta })}
                    </button>
                  )}
                  <ul>{lista.map(linha)}</ul>
                </details>
              );
            })}
          </>
        ) : (
          <ul>{itens.map(linha)}</ul>
        )}
      </div>
    </details>
  );
}
