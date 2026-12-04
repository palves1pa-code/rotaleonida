// Guias em checklist: categorias de colecionáveis e atividades (dados do Map Genie, com autorização).
import "server-only";
import raros from "@/public/data/raros.json";
import { CATEGORIAS, GRUPO_POR_ID } from "./categorias";
import { PONTOS } from "./dados";
import type { Categoria } from "./tipos";
import { fichaEn, temItem, urlItem, urlItemEn } from "./itens";

const FICHAS = raros as unknown as Record<string, { onde: string | null; ficha: [string, string][] }>;

export type ItemGuia = { id: string; slug: string; nome: string; local: string; onde: string | null; detalhe: string | null; url: string | null };
export type SecaoGuia = { titulo: string; itens: ItemGuia[] };

/** Categorias que viram guia: as que têm pontos com ficha "onde encontrar" */
export const CATEGORIAS_GUIA: Categoria[] = CATEGORIAS.filter(
  (c) => {
    const lista = PONTOS.filter((p) => p.categoria === c.id);
    const doGuia = lista.filter((p) => p.fonte === "mapgenie").length;
    return c.grupo !== "lugares" && lista.length > 0 && doGuia / lista.length >= 0.8;
  },
);

const nomeCondado = (c: string | null, en: boolean) =>
  c ? (en ? c : `Condado de ${c.replace(/ County$/, "")}`) : en ? "Other places" : "Outros lugares";

export function guiaDaCategoria(id: string, idioma: "pt" | "en" = "pt"): { total: number; secoes: SecaoGuia[] } {
  const en = idioma === "en";
  const pontos = PONTOS.filter((p) => p.categoria === id).sort((a, b) =>
    (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR", { numeric: true }),
  );
  const secoes = new Map<string, ItemGuia[]>();
  for (const p of pontos) {
    const chave = p.subcategoria ?? nomeCondado(p.condado, en);
    const f = en && temItem(p) ? fichaEn(p) : FICHAS[p.id];
    const item: ItemGuia = {
      id: p.id,
      slug: p.slug,
      nome: (en && temItem(p) ? fichaEn(p).nome : p.nome) ?? "—",
      local: [...new Set([p.bairro, p.regiao].filter(Boolean))].join(", ") || "Leonida",
      onde: f?.onde ?? null,
      detalhe: f?.ficha?.length ? f.ficha.slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(" · ") : null,
      url: temItem(p) ? (en ? urlItemEn(p) : urlItem(p)) : null,
    };
    if (!secoes.has(chave)) secoes.set(chave, []);
    secoes.get(chave)!.push(item);
  }
  return {
    total: pontos.length,
    secoes: [...secoes.entries()].sort((a, b) => b[1].length - a[1].length).map(([titulo, itens]) => ({ titulo, itens })),
  };
}

export const grupoDoGuia = (c: Categoria) => GRUPO_POR_ID[c.grupo];
