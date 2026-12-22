// Dados da calculadora "Quanto falta pra comprar": o que dá para comprar (armas e imóveis com preço)
// e de onde vem o dinheiro (carros raros pelo valor de venda e roubos pelo menor valor citado). Fichas: Map Genie e GTABase.
import "server-only";
import raros from "@/public/data/raros.json";
import { PONTOS } from "@/lib/dados";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { armasBanco } from "./catalogo";

type Ficha = { ficha: [string, string][] };
const FICHAS = raros as unknown as Record<string, Ficha>;
const menor = (s: string | undefined) => {
  const m = s?.match(/\$\s*([\d.]+)/);
  return m ? Number(m[1].replace(/\./g, "")) || 0 : 0;
};

export interface Alvo { id: string; nome: string; tipo: string; preco: number }
export interface Fonte { id: string; nome: string; slug: string; tipo: string; valor: number; faixa: boolean }

export function dadosCalculadora() {
  const porId = new Map(PONTOS.map((p) => [p.id, p]));
  const alvos: Alvo[] = armasBanco()
    .filter((a) => a.valor)
    .map((a) => ({ id: `arma:${a.id}`, nome: a.nome, tipo: a.grupo, preco: a.valor as number }));
  const fontes: Fonte[] = [];
  for (const [id, f] of Object.entries(FICHAS)) {
    const p = porId.get(id);
    if (!p) continue;
    const campos = Object.fromEntries(f.ficha);
    const nome = p.nome ?? CATEGORIA_POR_ID[p.categoria]?.singular ?? id;
    if (campos["Preço"]) alvos.push({ id, nome, tipo: CATEGORIA_POR_ID[p.categoria]?.singular ?? "Imóvel", preco: menor(campos["Preço"]) });
    if (campos["Valor de venda"]) fontes.push({ id, nome, slug: p.slug, tipo: "Carro raro (venda)", valor: menor(campos["Valor de venda"]), faixa: false });
    else if (campos["Valor do roubo"]) {
      const faixa = /\ba\b/.test(campos["Valor do roubo"]);
      fontes.push({ id, nome, slug: p.slug, tipo: `${CATEGORIA_POR_ID[p.categoria]?.singular ?? "Roubo"} (roubo)`, valor: menor(campos["Valor do roubo"]), faixa });
    }
  }
  return {
    alvos: alvos.filter((a) => a.preco > 0).sort((a, b) => a.nome.localeCompare(b.nome)),
    fontes: fontes.filter((f) => f.valor > 0).sort((a, b) => b.valor - a.valor),
  };
}
