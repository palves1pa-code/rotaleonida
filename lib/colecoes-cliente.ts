// Coleções dos visuais únicos no mapa (mesmos grupos de lib/colecoes.ts, que é só do servidor).
import type { PontoCliente } from "./pontos-cliente";

const GRUPOS: [string, RegExp][] = [
  ["Relógios Ark Royal", /Ark Royal/],
  ["Relógios Crowex", /^Crowex/],
  ["Relógios Novak Laurent", /^Novak Laurent/],
  ["Penteados únicos", /^Penteado /],
  ["Barbas e bigodes únicos", /^Pelos faciais/],
  ["Maquiagens únicas", /^Maquiagem/],
  ["Tatuagens únicas", /^Tatuagem/],
];
const OUTROS = "Bonés, óculos e roupas únicos";

/** Agrupa os visuais únicos (nome em PT) na ordem das coleções */
export function agruparVisuais(lista: PontoCliente[]): [string, PontoCliente[]][] {
  const m = new Map<string, PontoCliente[]>([...GRUPOS.map(([n]) => [n, []] as [string, PontoCliente[]]), [OUTROS, []]]);
  for (const p of lista) {
    const g = GRUPOS.find(([, re]) => re.test(p.nome ?? ""))?.[0] ?? OUTROS;
    m.get(g)!.push(p);
  }
  return [...m.entries()].filter(([, l]) => l.length);
}
