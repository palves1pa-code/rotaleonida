// Novidades do site (data/novidades.json): versão mais nova, totais e contagem do que entrou.
import dados from "@/data/novidades.json";

export interface ItemNovidade {
  emoji: string;
  texto: string;
  qtd?: number;
  rotulo?: string;
  link?: string;
}

export interface Versao {
  versao: string;
  data: string;
  titulo: string;
  itens: ItemNovidade[];
}

export const VERSOES = dados.versoes as Versao[];
export const ULTIMA = VERSOES[0];

/** Quantas coisas entraram na versão (soma das quantidades de cada novidade) */
export const totalIncluido = (v: Versao) => v.itens.reduce((s, i) => s + (i.qtd ?? 1), 0);

export const dataBr = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
