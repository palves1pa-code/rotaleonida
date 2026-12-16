// Páginas de item (colecionáveis, atividades, veículos e armas raras): /onde-fica/[slug] e /en/location/[slug].
// Localizações do Map Genie (uso autorizado, com crédito), traduzidas pela Rota Leonida.
import "server-only";
import raros from "@/public/data/raros.json";
import itensEn from "@/data/itens-en.json";
import { CATEGORIA_POR_ID } from "./categorias";
import { DICIONARIO } from "./i18n";
import { PONTOS } from "./dados";
import type { Ponto } from "./tipos";
import { midia } from "@/lib/site";

type Ficha = { onde: string | null; ficha: [string, string][]; link: string; fotos?: number };
type FichaEn = { slug: string; nome: string; onde: string | null; ficha: [string, string][] };
const FICHAS = raros as unknown as Record<string, Ficha>;
const EN = itensEn as unknown as Record<string, FichaEn>;

/** Itens com página: todos do Map Genie que têm versão em inglês (sem os caixas eletrônicos) */
export const ITENS: Ponto[] = PONTOS.filter((p) => p.fonte === "mapgenie" && EN[p.id]);
const porSlug = new Map(ITENS.map((p) => [p.slug, p]));
const porSlugEn = new Map(ITENS.map((p) => [EN[p.id].slug, p]));

export const itemPorSlug = (s: string) => porSlug.get(s);
export const itemPorSlugEn = (s: string) => porSlugEn.get(s);
export const fichaDoItem = (p: Ponto) => FICHAS[p.id] ?? null;
export const fichaEn = (p: Ponto) => EN[p.id];
export const slugEn = (p: Ponto) => EN[p.id].slug;
export const temItem = (p: Ponto) => Boolean(EN[p.id]);

export const urlItem = (p: Ponto) => `/onde-fica/${p.slug}`;
export const urlItemEn = (p: Ponto) => `/en/location/${EN[p.id].slug}`;

/** Quantas fotos próprias (public/midia/r/{id}-{n}.webp, 800×450) */
export const fotosDoItem = (p: Ponto) =>
  Array.from({ length: FICHAS[p.id]?.fotos ?? 0 }, (_, i) => midia(`/midia/r/${p.id}-${i + 1}.webp`));

/** Página com conteúdo de verdade (texto, ficha ou foto); as demais ficam fora do índice do Google */
export function itemRico(p: Ponto) {
  const f = FICHAS[p.id];
  return Boolean(f?.onde || f?.ficha?.length || f?.fotos || EN[p.id]?.onde);
}

export const nomeCategoriaEn = (id: string) => {
  const c = CATEGORIA_POR_ID[id as keyof typeof CATEGORIA_POR_ID];
  return DICIONARIO[c.nome]?.en ?? c.nome;
};
export const singularEn = (id: string) => {
  const c = CATEGORIA_POR_ID[id as keyof typeof CATEGORIA_POR_ID];
  return DICIONARIO[c.singular]?.en ?? nomeCategoriaEn(id);
};

const dist = (a: Ponto, b: Ponto) => Math.hypot(a.coords.x - b.coords.x, a.coords.y - b.coords.y);

/** Itens mais próximos: da mesma categoria e de outras */
export function vizinhosDoItem(p: Ponto, n = 8) {
  const outros = ITENS.filter((o) => o.id !== p.id)
    .map((o) => ({ o, d: dist(p, o) }))
    .sort((a, b) => a.d - b.d);
  return {
    mesma: outros.filter((x) => x.o.categoria === p.categoria).slice(0, n),
    outras: outros.filter((x) => x.o.categoria !== p.categoria).slice(0, n),
  };
}

/** Anterior e próximo na categoria (ordem do guia: nome, com números em ordem) */
export function vizinhosNaLista(p: Ponto) {
  const lista = ITENS.filter((o) => o.categoria === p.categoria).sort((a, b) =>
    (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR", { numeric: true }),
  );
  const i = lista.findIndex((o) => o.id === p.id);
  return { anterior: lista[i - 1] ?? null, proximo: lista[i + 1] ?? null, posicao: i + 1, total: lista.length };
}

/** Distância em metros (1 unidade do mapa ≈ 1 m no jogo), arredondada */
export const metros = (d: number) => (d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1).replace(".", ",")} km`);
export const meters = (d: number) => (d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1)} km`);

export const localDoItem = (p: Ponto) => [...new Set([p.bairro, p.regiao].filter(Boolean))].join(", ") || "Leonida";
export const condado = (p: Ponto) => p.condado?.replace(/ County$/, "") ?? null;

/** Frase do site em inglês (dicionário do mapa); sem tradução, devolve null */
export const emIngles = (pt: string | null | undefined) => (pt ? (DICIONARIO[pt]?.en ?? null) : null);
