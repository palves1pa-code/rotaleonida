// Coleções: grupos de itens com nome em comum (relógios por marca, cartas por série, penteados…).
// Viram páginas-guia (/colecao/[slug] e /en/collection/[slug]) e um bloco nas páginas de cada item.
import "server-only";
import { PONTOS } from "./dados";
import { fichaEn, temItem } from "./itens";
import type { Ponto } from "./tipos";

export interface Colecao {
  slug: string;
  slugEn: string;
  nome: string;
  nomeEn: string;
  /** singular para títulos: "relógio", "watch" */
  tipo: string;
  tipoEn: string;
  intro: string;
  introEn: string;
  /** coleção "mãe" (ex.: todos os relógios) */
  pai?: string;
  itens: Ponto[];
}

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const ordenar = (lista: Ponto[]) => [...lista].sort((a, b) => (a.nome ?? "").localeCompare(b.nome ?? "", "en", { numeric: true }));
const comPagina = (lista: Ponto[]) => ordenar(lista.filter((p) => temItem(p)));
const visuais = PONTOS.filter((p) => p.categoria === "visuais-unicos");
const de = (re: RegExp) => comPagina(visuais.filter((p) => re.test(p.nome ?? "")));

const MARCAS: { re: RegExp; nome: string; slug: string }[] = [
  { re: /Ark Royal/, nome: "Ark Royal", slug: "ark-royal" },
  { re: /^Crowex/, nome: "Crowex", slug: "crowex" },
  { re: /^Novak Laurent/, nome: "Novak Laurent", slug: "novak-laurent" },
];
const RELOGIO = /Ark Royal|^Crowex|^Novak Laurent/;

function relogios(): Colecao[] {
  const todos = de(RELOGIO);
  const geral: Colecao = {
    slug: "relogios",
    slugEn: "watches",
    nome: "Relógios",
    nomeEn: "Watches",
    tipo: "relógio",
    tipoEn: "watch",
    intro: `Os relógios de luxo do GTA 6 entram na coleção de visuais únicos: cada modelo e cor fica num ponto diferente de Leonida, em casas, cofres, iates e lojas. São ${todos.length} no mapa, de ${MARCAS.length} marcas: ${MARCAS.map((m) => m.nome).join(", ")}.`,
    introEn: `Luxury watches in GTA 6 are part of the unique looks collection: each model and color is in a different spot in Leonida, inside houses, safes, yachts and stores. There are ${todos.length} on the map, from ${MARCAS.length} brands: ${MARCAS.map((m) => m.nome).join(", ")}.`,
    itens: todos,
  };
  const porMarca = MARCAS.map((m) => {
    const itens = de(m.re);
    return {
      slug: `relogios-${m.slug}`,
      slugEn: `${m.slug}-watches`,
      nome: `Relógios ${m.nome}`,
      nomeEn: `${m.nome} watches`,
      tipo: `relógio ${m.nome}`,
      tipoEn: `${m.nome} watch`,
      intro: `Todos os ${itens.length} relógios ${m.nome} do GTA 6, cada um num lugar diferente de Leonida. Fazem parte da coleção de visuais únicos: abaixo, onde fica cada modelo e cor, com foto e posição no mapa.`,
      introEn: `All ${itens.length} ${m.nome} watches in GTA 6, each hidden in a different spot in Leonida. They are part of the unique looks collection: below is where to find each model and color, with photos and the exact spot on the map.`,
      pai: "relogios",
      itens,
    } satisfies Colecao;
  });
  return [geral, ...porMarca];
}

function outrosVisuais(): Colecao[] {
  const grupos: [string, string, string, string, string, string, RegExp, string, string][] = [
    ["penteados", "hairstyles", "Penteados únicos", "Unique hairstyles", "penteado", "hairstyle", /^Penteado /,
      "Penteados da coleção de visuais únicos, de Jason e de Lucia: cada um fica num ponto do mapa. Em vários deles, você libera escaneando com o celular uma revista ou objeto no local.",
      "Hairstyles from the unique looks collection, for Jason and Lucia: each one is in a spot on the map. For many of them, you unlock it by scanning a magazine or object there with your phone."],
    ["pelos-faciais", "facial-hair", "Barbas e bigodes únicos", "Unique facial hair", "barba", "facial hair style", /^Pelos faciais/,
      "Estilos de barba e bigode da coleção de visuais únicos: cada um fica num ponto do mapa.",
      "Beard and mustache styles from the unique looks collection: each one is in a spot on the map."],
    ["maquiagens", "makeup", "Maquiagens únicas", "Unique makeup", "maquiagem", "makeup look", /^Maquiagem/,
      "Maquiagens da coleção de visuais únicos: cada uma fica num ponto do mapa.",
      "Makeup looks from the unique looks collection: each one is in a spot on the map."],
    ["tatuagens", "tattoos", "Tatuagens únicas", "Unique tattoos", "tatuagem", "tattoo", /^Tatuagem/,
      "Tatuagens da coleção de visuais únicos: cada desenho fica num ponto do mapa.",
      "Tattoos from the unique looks collection: each design is in a spot on the map."],
  ];
  const lista: Colecao[] = grupos.map(([slug, slugEn, nome, nomeEn, tipo, tipoEn, re, intro, introEn]) => ({
    slug, slugEn, nome, nomeEn, tipo, tipoEn, intro, introEn, itens: de(re),
  }));
  const usados = new Set([...relogios()[0].itens, ...lista.flatMap((c) => c.itens)].map((p) => p.id));
  lista.push({
    slug: "acessorios-e-roupas-unicos",
    slugEn: "unique-hats-glasses-and-clothing",
    nome: "Bonés, óculos e roupas únicos",
    nomeEn: "Unique hats, glasses and clothing",
    tipo: "visual único",
    tipoEn: "unique look",
    intro: "Bonés, chapéus, máscaras, óculos e camisas da coleção de visuais únicos: cada um fica num ponto do mapa.",
    introEn: "Caps, hats, masks, glasses and shirts from the unique looks collection: each one is in a spot on the map.",
    itens: comPagina(visuais.filter((p) => !usados.has(p.id))),
  });
  return lista;
}

function cartas(): Colecao[] {
  const porSerie = new Map<string, Ponto[]>();
  for (const p of PONTOS) {
    if (p.categoria !== "cartas" || !p.subcategoria) continue;
    porSerie.set(p.subcategoria, [...(porSerie.get(p.subcategoria) ?? []), p]);
  }
  return [...porSerie.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([serie, lista]) => {
      const itens = comPagina(lista);
      const s = slugify(serie);
      return {
        slug: `cartas-${s}`,
        slugEn: `${s}-cards`,
        nome: `Cartas ${serie}`,
        nomeEn: `${serie} cards`,
        tipo: `carta ${serie}`,
        tipoEn: `${serie} card`,
        intro: `A série ${serie} tem ${itens.length} cartas colecionáveis espalhadas por Leonida. Abaixo, onde fica cada uma, com foto e posição no mapa.`,
        introEn: `The ${serie} set has ${itens.length} collectible cards spread across Leonida. Below is where to find each one, with photos and the exact spot on the map.`,
        itens,
      } satisfies Colecao;
    })
    .filter((c) => c.itens.length > 1);
}

export const COLECOES: Colecao[] = [...relogios(), ...outrosVisuais(), ...cartas()].filter((c) => c.itens.length > 1);

const porSlug = new Map(COLECOES.map((c) => [c.slug, c]));
const porSlugEn = new Map(COLECOES.map((c) => [c.slugEn, c]));
export const colecaoPorSlug = (s: string) => porSlug.get(s);
export const colecaoPorSlugEn = (s: string) => porSlugEn.get(s);
export const urlColecao = (c: Colecao) => `/colecao/${c.slug}`;
export const urlColecaoEn = (c: Colecao) => `/en/collection/${c.slugEn}`;

/** Coleção mais específica do item (marca antes de "todos os relógios") */
export function colecaoDoItem(p: Ponto): Colecao | null {
  const todas = COLECOES.filter((c) => c.itens.some((i) => i.id === p.id));
  return todas.find((c) => c.pai) ?? todas[0] ?? null;
}

/** Link do mapa com a rota por todos os itens (o mapa ordena as paradas) */
export const urlRota = (c: Colecao, en = false) =>
  `/?rota=${c.itens.map((p) => p.slug).join(",")}&titulo=${encodeURIComponent(en ? c.nomeEn : c.nome)}${en ? "&lang=en" : ""}`;

export const nomeItem = (p: Ponto, en: boolean) => (en && temItem(p) ? fichaEn(p).nome : p.nome) ?? "—";

/** Coleções agrupadas para os índices */
export const GRUPOS_COLECOES = [
  { titulo: "Relógios", tituloEn: "Watches", lista: COLECOES.filter((c) => c.slug.startsWith("relogios")) },
  {
    titulo: "Visuais únicos",
    tituloEn: "Unique looks",
    lista: COLECOES.filter((c) => ["penteados", "pelos-faciais", "maquiagens", "tatuagens", "acessorios-e-roupas-unicos"].includes(c.slug)),
  },
  { titulo: "Cartas colecionáveis", tituloEn: "Trading cards", lista: COLECOES.filter((c) => c.slug.startsWith("cartas-")) },
];

/** Tipo para o título do item, sem repetir o que já está no nome ("Ark Royal Quantum (watch)", não "(Ark Royal watch)") */
export function tipoNoTitulo(p: Ponto, nome: string, en: boolean, tipoCategoria: string): string | null {
  const c = colecaoDoItem(p);
  const pai = c?.pai ? COLECOES.find((x) => x.slug === c.pai) : null;
  let tipo = c ? (en ? c.tipoEn : c.tipo) : tipoCategoria;
  const marca = c && pai ? (en ? c.nomeEn.replace(/ watches$/, "") : c.nome.replace(/^Relógios /, "")) : null;
  if (pai && marca && nome.includes(marca)) tipo = en ? pai.tipoEn : pai.tipo;
  const base = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  return base(nome).startsWith(base(tipo).split(" ")[0]) ? null : tipo;
}
