// Retrospectiva Leonida: números do progresso do jogador, calculados no aparelho
// (nada sai daqui além do que ele escolher pôr na imagem para compartilhar).
import type { PontoCliente } from "./pontos-cliente";
import type { DadosMissoes } from "./missoes-cliente";
import { emOrdem, capituloPeloProgresso, TERMINEI } from "./missoes-cliente";
import type { CategoriaId } from "./tipos";

export interface Retro {
  itens: number;
  totalItens: number;
  missoes: number;
  totalMissoes: number;
  /** capítulo atual (99 = terminou) */
  capitulo: number;
  categoriaTop: CategoriaId | null;
  categoriaTopN: number;
  condadoTop: string | null;
  dias: number;
  diaRecorde: number;
  desde: number | null;
}

export function calcularRetro(pontos: PontoCliente[], missoes: DadosMissoes | null, achados: ReadonlySet<string>, quando: Record<string, number>): Retro {
  const porCat = new Map<CategoriaId, number>();
  const porCondado = new Map<string, number>();
  let itens = 0;
  for (const p of pontos) {
    if (!achados.has(p.id)) continue;
    itens++;
    porCat.set(p.categoria, (porCat.get(p.categoria) ?? 0) + 1);
    if (p.condado) porCondado.set(p.condado, (porCondado.get(p.condado) ?? 0) + 1);
  }
  const top = <K,>(m: Map<K, number>) => [...m.entries()].sort((a, b) => b[1] - a[1])[0] ?? null;
  const cat = top(porCat);
  const cond = top(porCondado);
  const ordem = missoes ? emOrdem(missoes.principais) : [];
  // Dias com algo marcado (horário de Brasília não importa aqui: é o dia do aparelho)
  const porDia = new Map<string, number>();
  let desde: number | null = null;
  for (const [id, t] of Object.entries(quando)) {
    if (!achados.has(id)) continue;
    const d = new Date(t);
    const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    porDia.set(k, (porDia.get(k) ?? 0) + 1);
    if (desde === null || t < desde) desde = t;
  }
  return {
    itens,
    totalItens: pontos.length,
    missoes: ordem.filter((m) => achados.has(m.id)).length,
    totalMissoes: ordem.length,
    capitulo: missoes ? capituloPeloProgresso(missoes.principais, achados) : 0,
    categoriaTop: cat?.[0] ?? null,
    categoriaTopN: cat?.[1] ?? 0,
    condadoTop: cond?.[0] ?? null,
    dias: porDia.size,
    diaRecorde: Math.max(0, ...porDia.values()),
    desde,
  };
}

/** Parâmetros da imagem (só números e códigos; o servidor traduz para nomes) */
export function paramsCartao(r: Retro, apelido: string) {
  const q = new URLSearchParams({
    i: String(r.itens),
    m: String(r.missoes),
    mt: String(r.totalMissoes),
    c: String(r.capitulo),
    d: String(r.dias),
    rec: String(r.diaRecorde),
  });
  if (r.categoriaTop) q.set("cat", r.categoriaTop), q.set("catn", String(r.categoriaTopN));
  if (r.condadoTop) q.set("co", r.condadoTop);
  if (apelido.trim()) q.set("n", apelido.trim().slice(0, 24));
  return q.toString();
}

export const nomeCapitulo = (c: number) => (c === TERMINEI ? "Zerou a história" : c === 0 ? "Prólogo" : `Capítulo ${["", "I", "II", "III", "IV", "V"][c] ?? c}`);
