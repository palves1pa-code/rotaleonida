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

// ---- Lugares reais da Flórida que inspiraram os locais do jogo ----
const slugCidade = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Cidade da Flórida a partir do endereço real ("…, Miami Beach, FL 33139, USA" -> "Miami Beach") */
export function cidadeReal(p: Ponto): string | null {
  const e = p.lugarReal?.endereco;
  const m = e?.match(/,\s*([^,]+?),\s*(?:FL|Florida)\b/);
  return m ? m[1].trim() : null;
}

export const pontosComLugarReal = () => PONTOS.filter((p) => p.lugarReal && (p.lugarReal.nome || p.lugarReal.endereco));

/** Cidades reais com pelo menos `minimo` locais, mais citadas primeiro */
export function cidadesReais(minimo = 3) {
  const m = new Map<string, Ponto[]>();
  for (const p of pontosComLugarReal()) {
    const c = cidadeReal(p);
    if (!c) continue;
    if (!m.has(c)) m.set(c, []);
    m.get(c)!.push(p);
  }
  return [...m.entries()]
    .filter(([, l]) => l.length >= minimo)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([nome, pontos]) => ({ nome, slug: slugCidade(nome), pontos }));
}

/** Ordena para vitrine: com as duas fotos e nome real primeiro */
export function ordenarParaVitrine(l: Ponto[]) {
  const nota = (p: Ponto) => (p.fotos.length === 2 ? 4 : p.fotos.length ? 2 : 0) + (p.lugarReal?.nome ? 2 : 0) + (p.nome ? 1 : 0);
  return [...l].sort((a, b) => nota(b) - nota(a));
}
