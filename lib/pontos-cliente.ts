// Decodifica public/data/pontos.min.json (gerado por scripts/build-pontos.mjs).
import { CATEGORIAS } from "./categorias";
import type { CategoriaId } from "./tipos";
import { normalizar } from "./texto";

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
  busca: string;
}

type Linha = [string, string, string, string, string, number, number, number, string, string, number, string];

export function decodificar(json: { pontos: Linha[] }): PontoCliente[] {
  return json.pontos.map(([id, slug, nome, bairro, regiao, cat, lng, lat, realNome, realEnd, f, condado]) => ({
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
    busca: normalizar([nome, bairro, regiao, condado, realNome, realEnd].filter(Boolean).join(" | ")),
  }));
}

export function tituloPonto(p: { nome: string | null; categoria: CategoriaId }) {
  if (p.nome) return p.nome;
  const c = CATEGORIAS.find((c) => c.id === p.categoria);
  return c && c.id !== "edificios" ? `${c.singular} sem nome` : "Edifício sem nome";
}

export const nomeCondado = (c: string | null) => (c ? `Condado de ${c.replace(/ County$/, "")}` : null);

export function localPonto(p: { bairro: string | null; regiao: string | null }) {
  return [p.bairro, p.regiao].filter(Boolean).join(", ") || "Leonida";
}
