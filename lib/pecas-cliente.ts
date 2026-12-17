"use client";
// Catálogo de peças no navegador (public/data/pecas.json, do GTAFits), baixado uma vez e reaproveitado,
// e o cálculo das lojas a visitar para comprar um conjunto de peças.
import { urlDados } from "./versao";

type Bruta = [string, string | null, "J" | "L" | null, string, string | null, number | null, string | null];
export type LojaPeca = { nome: string; estilo: string; pecas: number[]; slug: string; onde: string | null };
export interface PecaCliente {
  nome: string;
  tipo: string;
  quem: "J" | "L" | null;
  slug: string;
  foto: string | null;
  preco: number | null;
  grupo: string;
  lojas: string[];
}
export type Catalogo = { itens: PecaCliente[]; porSlug: Map<string, PecaCliente>; lojas: Record<string, LojaPeca> };

let promessa: Promise<Catalogo> | null = null;
export function carregarPecas(): Promise<Catalogo> {
  promessa ??= fetch(urlDados("pecas.json"))
    .then((r) => r.json())
    .then((d: { pecas: Bruta[]; lojas: Record<string, LojaPeca> }) => {
      const lojasDe: string[][] = d.pecas.map(() => []);
      for (const [k, l] of Object.entries(d.lojas)) for (const i of l.pecas) lojasDe[i]?.push(k);
      const itens = d.pecas.map((p, i) => ({
        nome: p[0], tipo: p[1] ?? "Item", quem: p[2], slug: p[3], foto: p[4], preco: p[5], grupo: p[6] ?? "Other", lojas: lojasDe[i],
      }));
      return { itens, porSlug: new Map(itens.map((i) => [i.slug, i])), lojas: d.lojas };
    })
    .catch((e) => {
      promessa = null;
      throw e;
    });
  return promessa;
}

/** Menor conjunto de lojas que vende tudo (guloso) e o link da rota no mapa */
export function lojasParaComprar(escolhidos: PecaCliente[], lojas: Record<string, LojaPeca>, titulo: string) {
  const resta = new Set(escolhidos.filter((i) => i.lojas.length));
  const paradas: { loja: LojaPeca; itens: PecaCliente[] }[] = [];
  while (resta.size) {
    const conta = new Map<string, number>();
    for (const i of resta) for (const k of i.lojas) conta.set(k, (conta.get(k) ?? 0) + 1);
    const [melhor] = [...conta.entries()].sort((a, b) => b[1] - a[1])[0];
    const itens = [...resta].filter((i) => i.lojas.includes(melhor));
    itens.forEach((i) => resta.delete(i));
    paradas.push({ loja: lojas[melhor], itens });
  }
  const href =
    paradas.length >= 2
      ? `/?rota=${paradas.map((p) => p.loja.slug).join(",")}&titulo=${encodeURIComponent(titulo)}`
      : paradas.length === 1
        ? `/?p=${paradas[0].loja.slug}`
        : null;
  return { paradas, href, total: escolhidos.reduce((s, i) => s + (i.preco ?? 0), 0) };
}
