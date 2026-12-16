// Ordem sugerida de visita (problema do caixeiro-viajante, aproximado).
// Não conhecemos as ruas do jogo: a distância é em linha reta no mapa.
import { lngLatParaJogo } from "./coords";

type Item = { id: string; lngLat: [number, number] };

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Vizinho mais próximo a partir de `inicio` + melhoria 2-opt. Devolve os itens na ordem. */
export function ordenarRota<T extends Item>(itens: T[], inicio?: [number, number]): T[] {
  if (itens.length < 3) return [...itens];
  const pts = itens.map((i) => lngLatParaJogo(i.lngLat[0], i.lngLat[1]));
  const ini = inicio ? lngLatParaJogo(inicio[0], inicio[1]) : pts[0];

  // 1) vizinho mais próximo
  const resta = new Set(itens.map((_, i) => i));
  const ordem: number[] = [];
  let atual = ini;
  while (resta.size) {
    let melhor = -1, d = Infinity;
    for (const i of resta) {
      const di = dist(atual, pts[i]);
      if (di < d) (d = di), (melhor = i);
    }
    ordem.push(melhor);
    resta.delete(melhor);
    atual = pts[melhor];
  }

  // 2) 2-opt: desfaz cruzamentos enquanto houver ganho (caminho aberto, saindo do início)
  const P = (k: number) => (k < 0 ? ini : pts[ordem[k]]);
  let melhorou = true, voltas = 0;
  while (melhorou && voltas++ < 50) {
    melhorou = false;
    for (let i = 0; i < ordem.length - 1; i++) {
      for (let j = i + 1; j < ordem.length; j++) {
        const a = P(i - 1), b = P(i), c = P(j), d = j + 1 < ordem.length ? P(j + 1) : null;
        const antes = dist(a, b) + (d ? dist(c, d) : 0);
        const depois = dist(a, c) + (d ? dist(b, d) : 0);
        if (depois + 1e-6 < antes) {
          ordem.splice(i, j - i + 1, ...ordem.slice(i, j + 1).reverse());
          melhorou = true;
        }
      }
    }
  }
  return ordem.map((i) => itens[i]);
}

/**
 * Tempo aproximado de uma rota: distância em linha reta a ~90 km/h (25 m/s; 1 unidade do mapa ≈ 1 m)
 * + `minPorItem` minutos em cada parada. É uma estimativa grosseira: não conhecemos as ruas do jogo.
 */
export function estimarRota<T extends Item>(itens: T[], inicio?: [number, number], minPorItem = 1.5) {
  const ordem = ordenarRota(itens, inicio);
  let d = 0;
  let ant = inicio ? lngLatParaJogo(inicio[0], inicio[1]) : null;
  for (const i of ordem) {
    const p = lngLatParaJogo(i.lngLat[0], i.lngLat[1]);
    if (ant) d += dist(ant, p);
    ant = p;
  }
  return { ordem, min: Math.max(1, Math.round(d / 25 / 60 + itens.length * minPorItem)), km: d / 1000 };
}

export const textoMin = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`);
