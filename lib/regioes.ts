// Condados, cidades e áreas de Leonida (polígonos do gtadb, CC BY 4.0) para as páginas /regiao.
import "server-only";
import regioesBrutas from "@/data/fontes/gtadb-regions.json";
import rotulos from "@/public/data/rotulos.json";
import missoesBrutas from "@/data/missoes.json";
import { PONTOS } from "./dados";
import type { Ponto } from "./tipos";

type Bruta = { id: string; name: string; municipality: string | null; county: string | null };
export type TipoRegiao = "condado" | "cidade" | "area";

export interface Regiao {
  slug: string;
  tipo: TipoRegiao;
  /** nome exibido (PT-BR quando há tradução) */
  nome: string;
  original: string;
  condado: string | null;
  cidade: string | null;
  lngLat: [number, number] | null;
}

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const nomeCondado = (c: string) => c.replace(/ County$/, "");
type Rot = { geometry: { coordinates: [number, number] }; properties: { tipo: string; nome: string; original: string } };
const ROT = (rotulos as unknown as { features: Rot[] }).features;
const rotulo = (original: string, tipo: string) => ROT.find((f) => f.properties.original === original && f.properties.tipo === tipo);

const BRUTAS = (regioesBrutas as Bruta[]).filter((r) => r.county);

export const REGIOES: Regiao[] = (() => {
  const lista: Regiao[] = [];
  for (const c of [...new Set(BRUTAS.map((r) => r.county!))]) {
    lista.push({ slug: `condado-de-${slugify(nomeCondado(c))}`, tipo: "condado", nome: `Condado de ${nomeCondado(c)}`, original: c, condado: c, cidade: null, lngLat: rotulo(c, "condado")?.geometry.coordinates ?? null });
  }
  for (const m of [...new Set(BRUTAS.map((r) => r.municipality).filter(Boolean) as string[])]) {
    const r = BRUTAS.find((x) => x.municipality === m)!;
    lista.push({ slug: slugify(m), tipo: "cidade", nome: m, original: m, condado: r.county, cidade: m, lngLat: rotulo(m, "cidade")?.geometry.coordinates ?? null });
  }
  for (const r of BRUTAS) {
    if (r.name === r.municipality || r.name === "Unknown") continue;
    const rot = rotulo(r.name, "area");
    let slug = slugify(r.name);
    if (lista.some((x) => x.slug === slug)) slug = `${slug}-${slugify(nomeCondado(r.county!))}`;
    lista.push({ slug, tipo: "area", nome: rot?.properties.nome ?? r.name, original: r.name, condado: r.county, cidade: r.municipality, lngLat: rot?.geometry.coordinates ?? null });
  }
  return lista;
})();

export const regiaoPorSlug = (slug: string) => REGIOES.find((r) => r.slug === slug) ?? null;

/** Pontos dentro da região */
export function pontosDaRegiao(r: Regiao): Ponto[] {
  if (r.tipo === "condado") return PONTOS.filter((p) => p.condado === r.original);
  if (r.tipo === "area") return PONTOS.filter((p) => p.area === r.original);
  // cidade: as áreas da cidade, ou a própria área quando a cidade é um polígono só
  const areas = new Set(BRUTAS.filter((b) => b.municipality === r.original).map((b) => b.name));
  return PONTOS.filter((p) => p.area && areas.has(p.area));
}

export const subRegioes = (r: Regiao) =>
  r.tipo === "condado"
    ? REGIOES.filter((x) => x.condado === r.original && x.tipo !== "condado" && !(x.tipo === "area" && x.cidade))
    : r.tipo === "cidade"
      ? REGIOES.filter((x) => x.tipo === "area" && x.cidade === r.original)
      : [];

export const regiaoMae = (r: Regiao) =>
  r.tipo === "area" && r.cidade
    ? REGIOES.find((x) => x.tipo === "cidade" && x.original === r.cidade) ?? null
    : r.tipo !== "condado" && r.condado
      ? REGIOES.find((x) => x.tipo === "condado" && x.original === r.condado) ?? null
      : null;

/** Missões sem spoiler (Prólogo e Capítulo I) com algum local dentro da região */
type MissaoBruta = { id: string; titulo: string; original?: string; capitulo: number | null; locais: { tipo: string; slug?: string; nome?: string }[] };
export function missoesDaRegiao(r: Regiao, pontos: Ponto[]) {
  const slugs = new Set(pontos.map((p) => p.slug));
  const dados = missoesBrutas as unknown as { principais: MissaoBruta[] };
  return dados.principais.filter(
    (m) =>
      m.capitulo !== null &&
      m.capitulo <= 1 &&
      m.locais.some((l) => (l.tipo === "ponto" && l.slug && slugs.has(l.slug)) || (l.tipo === "area" && l.nome === r.original)),
  );
}
