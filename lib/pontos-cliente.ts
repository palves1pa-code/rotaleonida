// Decodifica public/data/pontos.min.json (gerado por scripts/build-pontos.mjs).
import { CATEGORIAS } from "./categorias";
import type { CategoriaId } from "./tipos";
import { normalizar } from "./texto";
import { traduzir, type Idioma } from "./traducao";

export interface PontoCliente {
  id: string;
  slug: string;
  nome: string | null;
  bairro: string | null;
  regiao: string | null;
  condado: string | null;
  categoria: CategoriaId;
  lngLat: [number, number];
  realNome: string | null;
  realEndereco: string | null;
  interior: boolean;
  demolido: boolean;
  fechado: boolean;
  naoConfirmado: boolean;
  temPagina: boolean;
  fotoJogo: boolean;
  fotoReal: boolean;
  premium: boolean;
  /** Coleção (cartas colecionáveis) */
  colecao: string | null;
  busca: string;
}

type Linha = [string, string, string, string, string, number, number, number, string, string, number, string, string?];

export function decodificar(json: { pontos: Linha[] }): PontoCliente[] {
  return json.pontos.map(([id, slug, nome, bairro, regiao, cat, lng, lat, realNome, realEnd, f, condado, colecao]) => ({
    id,
    slug,
    nome: nome || null,
    bairro: bairro || null,
    regiao: regiao || null,
    condado: condado || null,
    categoria: CATEGORIAS[cat].id,
    lngLat: [lng, lat],
    realNome: realNome || null,
    realEndereco: realEnd || null,
    interior: !!(f & 1),
    demolido: !!(f & 2),
    fechado: !!(f & 4),
    naoConfirmado: !!(f & 8),
    temPagina: !!(f & 16),
    fotoJogo: !!(f & 32),
    fotoReal: !!(f & 64),
    premium: !!(f & 128),
    colecao: colecao || null,
    busca: normalizar([nome, bairro, regiao, condado, realNome, realEnd, colecao].filter(Boolean).join(" | ")),
  }));
}

export function tituloPonto(p: { nome: string | null; categoria: CategoriaId }, idioma: Idioma = "pt") {
  if (p.nome) return p.nome;
  const c = CATEGORIAS.find((c) => c.id === p.categoria);
  return c && c.id !== "edificios"
    ? traduzir(idioma, "{tipo} sem nome", {
        tipo: idioma === "en" ? traduzir(idioma, c.singular).toLowerCase() : traduzir(idioma, c.singular),
      })
    : traduzir(idioma, "Edifício sem nome");
}

export const nomeCondado = (c: string | null, idioma: Idioma = "pt") =>
  c ? traduzir(idioma, "Condado de {nome}", { nome: c.replace(/ County$/, "") }) : null;

export function localPonto(p: { bairro: string | null; regiao: string | null }) {
  return [...new Set([p.bairro, p.regiao].filter(Boolean))].join(", ") || "Leonida";
}

/** Locais sugeridos pela comunidade e aprovados no /admin (GET /api/sugestoes) */
export type LocalSugerido = { id: string; nome: string | null; categoria: string | null; descricao: string; lng: number; lat: number };
export function pontosSugeridos(locais: LocalSugerido[]): PontoCliente[] {
  const ids = new Set(CATEGORIAS.map((c) => c.id));
  return locais
    .filter((l) => Number.isFinite(l.lng) && Number.isFinite(l.lat))
    .map((l) => ({
      id: `sg-${l.id}`,
      slug: `sugerido-${l.id.slice(0, 8)}`,
      nome: l.nome,
      bairro: null,
      regiao: null,
      condado: null,
      categoria: l.categoria && ids.has(l.categoria) ? l.categoria : "pontos-turisticos",
      lngLat: [l.lng, l.lat] as [number, number],
      realNome: null,
      realEndereco: null,
      interior: false,
      demolido: false,
      fechado: false,
      naoConfirmado: true,
      temPagina: false,
      fotoJogo: false,
      fotoReal: false,
      premium: false,
      colecao: null,
      busca: normalizar([l.nome, l.descricao].filter(Boolean).join(" | ")),
    }));
}
