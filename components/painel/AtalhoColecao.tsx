"use client";
// Atalhos de colecionáveis (cartas e easter eggs): mostrar no mapa, rota das que faltam e progresso por coleção.
import { useMemo } from "react";
import { Eye, Route, type LucideIcon } from "lucide-react";
import type { PontoCliente } from "@/lib/pontos-cliente";
import type { CategoriaId } from "@/lib/tipos";
import { useT } from "@/lib/idioma";

interface Props {
  titulo: string;
  sub: string;
  Icone: LucideIcon;
  categoria: CategoriaId;
  pontos: PontoCliente[];
  achados: ReadonlySet<string>;
  onMostrar(ids: CategoriaId[]): void;
  onRota(titulo: string, lista: PontoCliente[]): void;
  /** Agrupa por coleção (cartas) */
  porColecao?: boolean;
}

export function AtalhoColecao({ titulo, sub, Icone, categoria, pontos, achados, onMostrar, onRota, porColecao }: Props) {
  const t = useT();
  const itens = useMemo(() => pontos.filter((p) => p.categoria === categoria), [pontos, categoria]);
  const achadas = itens.filter((p) => achados.has(p.id)).length;
  const colecoes = useMemo(() => {
    if (!porColecao) return [];
    const m = new Map<string, PontoCliente[]>();
    for (const p of itens) {
      const c = p.colecao ?? t("Outras");
      m.set(c, [...(m.get(c) ?? []), p]);
    }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [itens, porColecao, t]);
  if (!itens.length) return null;
  const faltam = itens.length - achadas;

  return (
    <details className="rotas-prontas atalho atalho-colecao">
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
      {porColecao && (
        <ul className="atalho-colecao__lista">
          {colecoes.map(([nome, lista]) => {
            const ok = lista.filter((p) => achados.has(p.id)).length;
            const resta = lista.length - ok;
            return (
              <li key={nome}>
                <button disabled={resta < 2} onClick={() => onRota(nome, lista)} title={t("Traçar rota desta coleção")}>
                  <b>{nome}</b>
                  <small>
                    {ok}/{lista.length} · {resta ? t("rota das {n} que faltam", { n: resta }) : t("completa!")}
                  </small>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </details>
  );
}
