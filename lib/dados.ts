// Acesso aos dados no servidor (build estático). Fase 2: trocar por Supabase mantendo as assinaturas.
import "server-only";
import todos from "@/data/pontos.json";
import { CATEGORIAS } from "./categorias";
import type { CategoriaId, Ponto } from "./tipos";

export const PONTOS = todos as unknown as Ponto[];
const porSlug = new Map(PONTOS.map((p) => [p.slug, p]));

export const pontoPorSlug = (slug: string) => porSlug.get(slug) ?? null;
export const pontosComPagina = () => PONTOS.filter((p) => p.temPagina);
export const pontosDaCategoria = (id: CategoriaId) => PONTOS.filter((p) => p.categoria === id);

export function contagemPorCategoria() {
  const c = Object.fromEntries(CATEGORIAS.map((cat) => [cat.id, 0])) as Record<CategoriaId, number>;
  for (const p of PONTOS) c[p.categoria]++;
  return c;
}

/** Agrupa por região, regiões com mais pontos primeiro */
export function agruparPorRegiao<T extends { regiao: string | null }>(lista: T[]) {
  const m = new Map<string, T[]>();
  for (const p of lista) {
    const r = p.regiao || "Leonida";
    if (!m.has(r)) m.set(r, []);
    m.get(r)!.push(p);
  }
  return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
}
