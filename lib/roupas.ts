// Catálogo de roupas, cortes e tatuagens (dados do GTAFits, uso autorizado) para as páginas /roupas.
import "server-only";
import dados from "@/public/data/pecas.json";
import { PONTOS } from "./dados";
import { slugify } from "./texto";
import type { Ponto } from "./tipos";

type Bruta = [string, string | null, "J" | "L" | null, string, string | null, number | null, string | null];

export interface Grupo {
  tag: string;
  slug: string;
  nome: string;
  singular: string;
  descricao: string;
}

// Ordem de exibição. A tag é a categoria do GTAFits; slug e nomes são nossos.
export const GRUPOS: Grupo[] = [
  { tag: "Tops", slug: "parte-de-cima", nome: "Parte de cima", singular: "Peça de cima", descricao: "camisetas, regatas, jaquetas, moletons e biquínis" },
  { tag: "Bottoms", slug: "parte-de-baixo", nome: "Parte de baixo", singular: "Peça de baixo", descricao: "calças, jeans, shorts, saias e calções de banho" },
  { tag: "One Pieces", slug: "vestidos-e-macacoes", nome: "Vestidos e macacões", singular: "Peça inteira", descricao: "vestidos, macacões e maiôs" },
  { tag: "Footwear", slug: "calcados", nome: "Calçados", singular: "Calçado", descricao: "tênis, botas, chinelos e sapatos" },
  { tag: "Accessories", slug: "acessorios", nome: "Acessórios", singular: "Acessório", descricao: "óculos, chapéus, bonés e joias" },
  { tag: "Tattoos", slug: "tatuagens", nome: "Tatuagens", singular: "Tatuagem", descricao: "tatuagens por parte do corpo" },
  { tag: "Hair", slug: "cabelos", nome: "Cabelos e barbas", singular: "Cabelo", descricao: "cortes, cores de cabelo e estilos de barba" },
  { tag: "Makeup", slug: "maquiagem", nome: "Maquiagem", singular: "Maquiagem", descricao: "maquiagens" },
  { tag: "Piercings", slug: "piercings", nome: "Piercings", singular: "Piercing", descricao: "piercings" },
  { tag: "Grillz", slug: "grillz", nome: "Grillz", singular: "Grillz", descricao: "grillz para os dentes" },
  { tag: "Other", slug: "outros", nome: "Trajes e outros", singular: "Item", descricao: "trajes completos e itens especiais" },
];
const GRUPO_POR_TAG = new Map(GRUPOS.map((g) => [g.tag, g]));
const GRUPO_POR_SLUG = new Map(GRUPOS.map((g) => [g.slug, g]));

export interface Loja {
  nome: string;
  estilo: string;
  ponto: Pick<Ponto, "slug" | "nome" | "bairro" | "regiao" | "temPagina"> | null;
}

export interface Peca {
  nome: string;
  tipo: string;
  personagem: "Jason" | "Lucia" | null;
  slug: string;
  foto: string | null;
  preco: number | null;
  grupo: Grupo;
  lojas: Loja[];
}

const PERSONAGEM = { J: "Jason", L: "Lucia" } as const;
const pontoPorOrigem = new Map(PONTOS.map((p) => [p.origemId, p]));
const lojasDaPeca: Loja[][] = (dados.pecas as Bruta[]).map(() => []);
for (const [origem, l] of Object.entries(dados.lojas as Record<string, { nome: string; estilo: string; pecas: number[] }>)) {
  const p = pontoPorOrigem.get(origem);
  const loja: Loja = {
    nome: l.nome,
    estilo: l.estilo,
    ponto: p ? { slug: p.slug, nome: p.nome, bairro: p.bairro, regiao: p.regiao, temPagina: p.temPagina } : null,
  };
  for (const i of l.pecas) lojasDaPeca[i]?.push(loja);
}

export const PECAS: Peca[] = (dados.pecas as Bruta[])
  .map((p, i) => ({
    nome: p[0],
    tipo: p[1] ?? "Item",
    personagem: p[2] ? PERSONAGEM[p[2]] : null,
    slug: p[3],
    foto: p[4],
    preco: p[5],
    grupo: GRUPO_POR_TAG.get(p[6] ?? "Other") ?? GRUPOS[GRUPOS.length - 1],
    lojas: lojasDaPeca[i],
  }))
  .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

const porSlug = new Map(PECAS.map((p) => [p.slug, p]));
export const pecaPorSlug = (slug: string) => porSlug.get(slug) ?? null;
export const grupoPorSlug = (slug: string) => GRUPO_POR_SLUG.get(slug) ?? null;
export const pecasDoGrupo = (g: Grupo) => PECAS.filter((p) => p.grupo === g);
export const urlPeca = (p: Peca) => `/roupas/${p.grupo.slug}/${p.slug}`;

/** Tipos de um grupo, com as peças de cada um, do tipo com mais peças para o com menos */
export function tiposDoGrupo(g: Grupo) {
  const m = new Map<string, Peca[]>();
  for (const p of pecasDoGrupo(g)) m.set(p.tipo, [...(m.get(p.tipo) ?? []), p]);
  return [...m.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "pt-BR"));
}

export const urlTipo = (g: Grupo, tipo: string) => `/roupas/${g.slug}/tipo/${slugify(tipo)}`;
export const tipoPorSlug = (g: Grupo, slug: string) => tiposDoGrupo(g).find(([t]) => slugify(t) === slug) ?? null;
/** Grupos pequenos mostram todas as peças na própria página; os grandes mostram os tipos */
export const grupoListaTudo = (g: Grupo) => pecasDoGrupo(g).length <= 80 || tiposDoGrupo(g).length === 1;
