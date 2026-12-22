// Dados da calculadora "Quanto falta pra comprar": o que dá para comprar (armas e imóveis com preço)
// e de onde vem o dinheiro, de vários jeitos para o jogo não virar só roubo de carro:
// carros raros (venda), assaltos a lojas, prêmios de corridas e de corridas de drone, containers SCOOP.
// Só entra o que tem valor citado pelas fontes (Map Genie e GTABase); faixas contam pelo menor valor.
// Colecionáveis não dão dinheiro com valor conhecido: entram como "pelo caminho", perto de cada parada.
import "server-only";
import raros from "@/public/data/raros.json";
import { PONTOS } from "@/lib/dados";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import type { CategoriaId } from "@/lib/tipos";
import { armasBanco } from "./catalogo";

type Ficha = { ficha: [string, string][] };
const FICHAS = raros as unknown as Record<string, Ficha>;
const menor = (s: string | undefined) => {
  const m = s?.match(/\$\s*([\d.]+)/);
  return m ? Number(m[1].replace(/\./g, "")) || 0 : 0;
};

export type TipoFonte = "carro" | "loja" | "corrida" | "drone" | "scoop";
export const TIPOS_FONTE: Record<TipoFonte, { nome: string; legal: boolean; como: string }> = {
  carro: { nome: "Carro raro para vender", legal: false, como: "Pegue o carro e venda" },
  loja: { nome: "Assalto a loja", legal: false, como: "Assalte o caixa" },
  corrida: { nome: "Corrida de rua", legal: true, como: "Vença a corrida" },
  drone: { nome: "Corrida de drone", legal: true, como: "Complete o percurso" },
  scoop: { nome: "Container SCOOP", legal: false, como: "Abra e venda o que tiver dentro" },
};
/** campo da ficha com o valor e o tipo de fonte de cada categoria */
const CAMPO: Partial<Record<CategoriaId, [string, TipoFonte]>> = {
  "veiculos-raros": ["Valor de venda", "carro"],
  "veiculos-randy": ["Valor de venda", "carro"],
  "veiculos-moses": ["Valor de venda", "carro"],
  "lojas-assalto": ["Valor do roubo", "loja"],
  corridas: ["Prêmio máximo", "corrida"],
  drones: ["Prêmio", "drone"],
  "containers-scoop": ["Valor citado", "scoop"],
  "caixas-scoop": ["Valor citado", "scoop"],
};
/** colecionáveis que valem a pena pegar no caminho */
const PELO_CAMINHO: CategoriaId[] = ["cartas", "flamingos", "meteoritos", "dobroes", "tesouro", "visuais-unicos", "leituras", "murais", "saltos", "sob-pontes"];
const RAIO = 250;

export interface Alvo { id: string; nome: string; tipo: string; preco: number }
export interface Fonte {
  id: string;
  nome: string;
  slug: string;
  tipo: TipoFonte;
  valor: number;
  faixa: boolean;
  regiao: string | null;
  x: number;
  y: number;
  /** colecionáveis a até 250 m: [nome da categoria, quantos, "id|slug"] */
  perto: [string, number, string[]][];
}

export function dadosCalculadora() {
  const porId = new Map(PONTOS.map((p) => [p.id, p]));
  const alvos: Alvo[] = armasBanco()
    .filter((a) => a.valor)
    .map((a) => ({ id: `arma:${a.id}`, nome: a.nome, tipo: a.grupo, preco: a.valor as number }));
  const extras = PONTOS.filter((p) => PELO_CAMINHO.includes(p.categoria));
  const fontes: Fonte[] = [];
  for (const [id, f] of Object.entries(FICHAS)) {
    const p = porId.get(id);
    if (!p) continue;
    const campos = Object.fromEntries(f.ficha);
    if (campos["Preço"]) alvos.push({ id, nome: p.nome ?? id, tipo: CATEGORIA_POR_ID[p.categoria]?.singular ?? "Imóvel", preco: menor(campos["Preço"]) });
    const c = CAMPO[p.categoria];
    if (!c || !campos[c[0]]) continue;
    const valor = menor(campos[c[0]]);
    if (!valor) continue;
    const grupos = new Map<string, string[]>();
    for (const e of extras) {
      if (Math.hypot(e.coords.x - p.coords.x, e.coords.y - p.coords.y) > RAIO) continue;
      const nome = CATEGORIA_POR_ID[e.categoria]?.nome ?? e.categoria;
      grupos.set(nome, [...(grupos.get(nome) ?? []), `${e.id}|${e.slug}`]);
    }
    fontes.push({
      id,
      nome: p.nome ?? CATEGORIA_POR_ID[p.categoria]?.singular ?? id,
      slug: p.slug,
      tipo: c[1],
      valor,
      faixa: /\ba\b|até/.test(campos[c[0]]),
      regiao: p.regiao,
      x: Math.round(p.coords.x),
      y: Math.round(p.coords.y),
      perto: [...grupos.entries()].map(([n, ids]) => [n, ids.length, ids] as [string, number, string[]]).sort((a, b) => b[1] - a[1]),
    });
  }
  return {
    alvos: alvos.filter((a) => a.preco > 0).sort((a, b) => a.nome.localeCompare(b.nome)),
    fontes: fontes.sort((a, b) => b.valor - a.valor),
  };
}
