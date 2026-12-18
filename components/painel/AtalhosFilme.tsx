"use client";
// Destaques da aba Rotas: carros de filme (rota pelos carros) e looks de filme (rota pelas lojas do look).
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, Clapperboard, Route, Shirt } from "lucide-react";
import carros from "@/data/carros-filme.json";
import looks from "@/data/looks-filme.json";
import { evento } from "@/lib/eventos";
import { useIdioma, useT } from "@/lib/idioma";
import { outfit } from "@/lib/outfit";
import { tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { urlDados } from "@/lib/versao";

interface Props {
  pontos: PontoCliente[];
  onRota(titulo: string, lista: PontoCliente[], incluirAchados?: boolean): void;
  onSelecionar(id: string): void;
}

const Cabeca = ({ Icone, titulo, sub }: { Icone: typeof Route; titulo: string; sub: string }) => (
  <summary className="rl-feature">
    <span className="rl-feature__icon">
      <Icone size={22} strokeWidth={2.4} aria-hidden />
    </span>
    <span className="rl-feature__txt">
      <span className="rl-feature__title">{titulo}</span>
      <span className="rl-feature__sub">{sub}</span>
    </span>
    <span className="rl-feature__palm menu-palm" aria-hidden />
  </summary>
);

export function AtalhoCarrosFilme({ pontos, onRota, onSelecionar }: Props) {
  const t = useT();
  const idioma = useIdioma();
  const lista = useMemo(() => {
    const porSlug = new Map(pontos.map((p) => [p.slug, p]));
    return carros
      .map((c) => ({ ...c, pts: c.slugs.map((s) => porSlug.get(s)).filter((p): p is PontoCliente => !!p) }))
      .filter((c) => c.pts.length);
  }, [pontos]);
  if (!lista.length) return null;
  const todos = lista.flatMap((c) => c.pts);
  const lembra = (c: (typeof lista)[number]) => (idioma === "en" ? c.lembra.en : c.lembra.pt);
  return (
    <details className="atalho atalho-colecao">
      <Cabeca Icone={Clapperboard} titulo={t("Carros de filme")} sub={t("Christine, Caça-Fantasmas e supercarros · {n} carros", { n: todos.length })} />
      <div className="atalho-colecao__acoes">
        <button className="chip" onClick={() => onRota(t("Carros de filme"), todos, true)}>
          <Route size={14} aria-hidden /> {t("Rota por todos ({n})", { n: todos.length })}
        </button>
        <Link prefetch={false} className="chip" href="/oficina">
          {t("Ver na Oficina")}
        </Link>
      </div>
      <ul className="rotas-botoes">
        {lista.map((c) => (
          <li key={c.id}>
            <button onClick={() => (c.pts.length > 1 ? onRota(lembra(c), c.pts, true) : onSelecionar(c.pts[0].id))}>
              <span className="rotas-botoes__emoji" aria-hidden>
                {c.emoji}
              </span>
              <span className="rotas-botoes__txt">
                <b>{lembra(c)}</b>
                <small>
                  {c.pts.length > 1
                    ? t("{n} unidades no mapa", { n: c.pts.length })
                    : `${tituloPonto(c.pts[0], idioma)} · ${[...new Set([c.pts[0].bairro, c.pts[0].regiao].filter(Boolean))].join(", ") || "Leonida"}`}
                </small>
              </span>
              <ChevronRight size={18} aria-hidden className="rotas-botoes__seta" />
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

type Bruta = [string, string | null, string | null, string, string | null, number | null, string | null];
type Loja = { slug: string; pecas: number[] };
let lojasDe: Promise<{ indice: Map<string, number>; lojas: Loja[] }> | null = null;
const carregar = () =>
  (lojasDe ??= fetch(urlDados("pecas.json"))
    .then((r) => r.json())
    .then((d: { pecas: Bruta[]; lojas: Record<string, Loja> }) => ({
      indice: new Map(d.pecas.map((p, i) => [p[3], i])),
      lojas: Object.values(d.lojas),
    })));

/** Menor conjunto de lojas que vende todas as peças (guloso), como no montador de outfit */
async function lojasDoLook(pecas: string[]) {
  const { indice, lojas } = await carregar();
  const resta = new Set(pecas.map((s) => indice.get(s)).filter((i): i is number => i != null));
  const paradas: string[] = [];
  while (resta.size) {
    let melhor: Loja | null = null;
    let n = 0;
    for (const l of lojas) {
      const c = l.pecas.filter((i) => resta.has(i)).length;
      if (c > n) [melhor, n] = [l, c];
    }
    if (!melhor) break;
    melhor.pecas.forEach((i) => resta.delete(i));
    paradas.push(melhor.slug);
  }
  return paradas;
}

export function AtalhoLooksFilme({ pontos, onRota, onSelecionar }: Props) {
  const t = useT();
  const [carregando, setCarregando] = useState<string | null>(null);
  const usar = async (l: (typeof looks.looks)[number]) => {
    setCarregando(l.id);
    evento("rota_look_filme", { look: l.nome });
    outfit.definir({ nome: l.nome, pecas: l.pecas });
    try {
      const slugs = await lojasDoLook(l.pecas);
      const porSlug = new Map(pontos.map((p) => [p.slug, p]));
      const lista = slugs.map((s) => porSlug.get(s)).filter((p): p is PontoCliente => !!p);
      if (lista.length > 1) onRota(`${t("Look")}: ${l.nome}`, lista, true);
      else if (lista[0]) onSelecionar(lista[0].id);
    } finally {
      setCarregando(null);
    }
  };
  return (
    <details className="atalho atalho-colecao">
      <Cabeca Icone={Shirt} titulo={t("Looks prontos")} sub={t("Jason e Lucia: rota pelas lojas de cada look · {n} looks", { n: looks.looks.length })} />
      <div className="atalho-colecao__acoes">
        <Link prefetch={false} className="chip" href="/outfit">
          <Shirt size={14} aria-hidden /> {t("Abrir o montador de outfit")}
        </Link>
      </div>
      <ul className="rotas-botoes">
        {looks.looks.map((l) => (
          <li key={l.id}>
            <button onClick={() => usar(l)} disabled={carregando === l.id}>
              <span className="rotas-botoes__emoji" aria-hidden>
                {l.emoji}
              </span>
              <span className="rotas-botoes__txt">
                <b>{l.nome}</b>
                <small>
                  {l.quem === "J" ? "Jason" : "Lucia"} · {l.tipo === "filme" ? t("Inspirado em {filme}", { filme: l.inspirado }) : t(l.inspirado)} · {carregando === l.id ? t("Calculando lojas…") : t("{n} peças", { n: l.pecas.length })}
                </small>
              </span>
              <ChevronRight size={18} aria-hidden className="rotas-botoes__seta" />
            </button>
          </li>
        ))}
      </ul>
      <p className="atalho-colecao__dica">{t("O look também fica salvo no montador de outfit, com o preço de cada peça.")}</p>
    </details>
  );
}
