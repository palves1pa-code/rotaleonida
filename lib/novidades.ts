// Novidades do site (data/novidades.json): versão mais nova, totais e contagem do que entrou.
import dados from "@/data/novidades.json";

type Idioma = "pt" | "en" | "es";

export interface ItemNovidade {
  emoji: string;
  texto: string;
  qtd?: number;
  rotulo?: string;
  link?: string;
  en?: { texto: string; rotulo?: string };
  es?: { texto: string; rotulo?: string };
}

export interface Versao {
  versao: string;
  data: string;
  titulo: string;
  itens: ItemNovidade[];
  en?: { titulo: string };
  es?: { titulo: string };
}

export const VERSOES = dados.versoes as unknown as Versao[];
export const ULTIMA = VERSOES[0];

/** Quantas coisas entraram na versão (soma das quantidades de cada novidade) */
export const totalIncluido = (v: Versao) => v.itens.reduce((s, i) => s + (i.qtd ?? 1), 0);

const LOCALE = { pt: "pt-BR", en: "en-US", es: "es-ES" } as const;

export const dataBr = (iso: string, idioma: Idioma = "pt") =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(LOCALE[idioma], { day: "numeric", month: "long", year: "numeric" });

/** Título e textos no idioma escolhido (cai no português se faltar a tradução) */
export const tituloVersao = (v: Versao, idioma: Idioma) => (idioma !== "pt" && v[idioma]?.titulo) || v.titulo;
export const textoItem = (i: ItemNovidade, idioma: Idioma) => (idioma !== "pt" && i[idioma]?.texto) || i.texto;
export const rotuloItem = (i: ItemNovidade, idioma: Idioma) => (idioma !== "pt" && i[idioma]?.rotulo) || i.rotulo;
