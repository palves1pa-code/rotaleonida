// Tier list (S, A, B, C) calculada só com os atributos do jogo (0 a 10) do banco de veículos e armas.
// Carros: média de velocidade, aceleração e asfalto (o que decide numa corrida ou fuga na cidade).
// Armas: média de dano, precisão, manuseio e alcance. Corte por posição: S = 10% do topo, A = 25%, B = 35%, C = resto.
import "server-only";
import { ATR_ARMA, ATR_VEICULO, armasBanco, veiculosBanco, type ItemBanco } from "./catalogo";

export interface ItemTier {
  id: string;
  nome: string;
  grupo: string;
  foto: string | null;
  silhueta?: string;
  nota: number;
  /** os 2 atributos mais fortes, para o "por que está aqui" */
  fortes: string[];
  valor: number | null;
  /** nota por $1.000 (só armas com preço) */
  custo?: number | null;
}
export type Tier = "S" | "A" | "B" | "C";
export const TIERS: Tier[] = ["S", "A", "B", "C"];

function montar(itens: ItemBanco[], idx: number[], nomes: string[], porPreco: boolean) {
  const com = itens
    .filter((i) => idx.every((k) => i.stats[k] != null))
    .map((i): ItemTier => {
      const vals = idx.map((k) => i.stats[k] as number);
      const nota = Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10;
      const ordem = idx.map((k, j) => [nomes[k], vals[j]] as const).sort((a, b) => b[1] - a[1]);
      return {
        id: i.id,
        nome: i.nome,
        grupo: i.grupo,
        foto: i.foto,
        silhueta: i.silhueta,
        nota,
        fortes: ordem.slice(0, 2).map(([n, v]) => `${n} ${v.toLocaleString("pt-BR")}`),
        valor: i.valor,
        custo: porPreco && i.valor ? Math.round((nota / (i.valor / 1000)) * 100) / 100 : null,
      };
    })
    .sort((a, b) => b.nota - a.nota || a.nome.localeCompare(b.nome));
  const n = com.length;
  const corte = [Math.ceil(n * 0.1), Math.ceil(n * 0.35), Math.ceil(n * 0.7)];
  const grupos: Record<Tier, ItemTier[]> = { S: [], A: [], B: [], C: [] };
  com.forEach((it, k) => grupos[k < corte[0] ? "S" : k < corte[1] ? "A" : k < corte[2] ? "B" : "C"].push(it));
  return { grupos, total: n };
}

export const tierCarros = () => montar(veiculosBanco().filter((v) => !["Barco", "Avião", "Helicóptero", "Aeronave", "Bicicleta"].includes(v.grupo)), [0, 1, 2], ATR_VEICULO, false);
export const tierArmas = () => montar(armasBanco(), [0, 1, 2, 3], ATR_ARMA, true);
