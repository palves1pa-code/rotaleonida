// Dados das prévias do Armeiro e da Oficina (servidor).
// Reais: nome, foto, preço/valor, ficha e onde achar (fichas do Map Genie, uso autorizado) e as lojas do mapa.
// Exemplo: atributos, acessórios, peças e preços das peças. Entram valores reais quando forem mapeados.
import raros from "@/public/data/raros.json";
import { PONTOS } from "./dados";

export interface Atributo {
  id: string;
  nome: string;
}
export interface Opcao {
  id: string;
  nome: string;
  preco: number;
  efeitos: Record<string, number>;
}
export interface Slot {
  id: string;
  nome: string;
  opcoes: Opcao[];
}
export interface Base {
  id: string;
  nome: string;
  foto: string | null;
  preco: number | null;
  precoRotulo: string;
  ficha: [string, string][];
  onde: string | null;
  slug: string | null;
  stats: Record<string, number>;
}
export interface Loja {
  nome: string;
  slug: string;
  onde: string | null;
}
export interface ConfigMontador {
  bases: Base[];
  atributos: Atributo[];
  slots: Slot[];
  lojas: Loja[];
}

type Ficha = { onde: string | null; ficha: [string, string][]; fotos?: number };
const FICHAS = raros as unknown as Record<string, Ficha>;
const dinheiro = (s?: string) => (s ? Number(s.replace(/\D/g, "")) || null : null);

// número estável por item (para os atributos de exemplo variarem de um item para outro)
function semente(id: string, i: number) {
  let h = 2166136261 ^ i;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967295;
}
const statsExemplo = (id: string, atributos: Atributo[]) =>
  Object.fromEntries(atributos.map((a, i) => [a.id, Math.round(28 + semente(id, i) * 42)]));

const lojasDa = (categoria: string): Loja[] =>
  PONTOS.filter((p) => p.categoria === categoria && p.nome && !p.nome.includes("?"))
    .slice(0, 6)
    .map((p) => ({ nome: p.nome as string, slug: p.slug, onde: p.bairro ?? p.regiao ?? null }));

const op = (id: string, nome: string, preco: number, efeitos: Record<string, number>): Opcao => ({ id, nome, preco, efeitos });

// ---------- Armeiro ----------
const ATR_ARMA: Atributo[] = [
  { id: "dano", nome: "Dano" },
  { id: "alcance", nome: "Alcance" },
  { id: "precisao", nome: "Precisão" },
  { id: "controle", nome: "Controle" },
  { id: "mobilidade", nome: "Mobilidade" },
];
const SLOTS_ARMA: Slot[] = [
  { id: "cano", nome: "Cano", opcoes: [op("cano-longo", "Cano longo", 950, { alcance: 12, precisao: 4, mobilidade: -6 }), op("cano-curto", "Cano curto", 620, { mobilidade: 8, alcance: -6 })] },
  { id: "boca", nome: "Boca do cano", opcoes: [op("supressor", "Supressor", 1200, { controle: 6, alcance: -4 }), op("compensador", "Compensador", 480, { controle: 10, mobilidade: -2 })] },
  { id: "mira", nome: "Mira", opcoes: [op("holografica", "Holográfica", 700, { precisao: 8 }), op("luneta", "Luneta 4x", 1350, { precisao: 14, alcance: 6, mobilidade: -8 })] },
  { id: "laser", nome: "Laser", opcoes: [op("laser-verde", "Laser tático", 520, { precisao: 6, mobilidade: 2 })] },
  { id: "empunhadura", nome: "Empunhadura", opcoes: [op("vertical", "Empunhadura vertical", 410, { controle: 9, mobilidade: -3 }), op("angulada", "Empunhadura angulada", 430, { mobilidade: 4, controle: 5 })] },
  { id: "carregador", nome: "Carregador", opcoes: [op("estendido", "Carregador estendido", 880, { dano: 4, mobilidade: -5 }), op("rapido", "Troca rápida", 760, { mobilidade: 6 })] },
  { id: "coronha", nome: "Coronha", opcoes: [op("coronha-leve", "Coronha leve", 390, { mobilidade: 8, controle: -4 }), op("coronha-pesada", "Coronha reforçada", 540, { controle: 8, mobilidade: -4 })] },
];

export function configArmeiro(): ConfigMontador {
  const bases = PONTOS.filter((p) => p.categoria === "armas-unicas" && FICHAS[p.id]?.fotos && dinheiro(FICHAS[p.id].ficha.find(([k]) => k === "Preço")?.[1]))
    .map((p): Base => {
      const f = FICHAS[p.id];
      const preco = dinheiro(f.ficha.find(([k]) => k === "Preço")?.[1]);
      return { id: p.id, nome: p.nome ?? "Arma", foto: `/midia/r/${p.id}-1.webp`, preco, precoRotulo: "Preço da arma", ficha: f.ficha, onde: f.onde, slug: p.slug, stats: statsExemplo(p.id, ATR_ARMA) };
    })
    .sort((a, b) => (b.preco ?? 0) - (a.preco ?? 0))
    .slice(0, 10);
  return { bases, atributos: ATR_ARMA, slots: SLOTS_ARMA, lojas: lojasDa("armas") };
}

// ---------- Oficina ----------
const ATR_CARRO: Atributo[] = [
  { id: "velocidade", nome: "Velocidade" },
  { id: "aceleracao", nome: "Aceleração" },
  { id: "frenagem", nome: "Frenagem" },
  { id: "tracao", nome: "Tração" },
  { id: "resistencia", nome: "Resistência" },
];
const SLOTS_CARRO: Slot[] = [
  { id: "motor", nome: "Motor", opcoes: [op("motor-2", "Motor estágio 2", 4500, { aceleracao: 8, velocidade: 5 }), op("motor-3", "Motor estágio 3", 9800, { aceleracao: 14, velocidade: 9 })] },
  { id: "turbo", nome: "Turbo", opcoes: [op("turbo", "Turbo", 7200, { aceleracao: 12, tracao: -3 })] },
  { id: "transmissao", nome: "Transmissão", opcoes: [op("cambio-esportivo", "Câmbio esportivo", 3800, { aceleracao: 6, velocidade: 3 })] },
  { id: "escapamento", nome: "Escapamento", opcoes: [op("escape-esportivo", "Escapamento esportivo", 1200, { aceleracao: 2 }), op("escape-titanio", "Escapamento de titânio", 2600, { aceleracao: 4, velocidade: 2 })] },
  { id: "rodas", nome: "Rodas e pneus", opcoes: [op("rodas-esportivas", "Rodas esportivas", 2100, { tracao: 6, frenagem: 2 }), op("off-road", "Rodas off-road", 1800, { tracao: 9, velocidade: -3 })] },
  { id: "suspensao", nome: "Suspensão", opcoes: [op("suspensao-baixa", "Suspensão rebaixada", 1600, { tracao: 7, resistencia: -2 }), op("suspensao-alta", "Suspensão elevada", 1400, { resistencia: 5, tracao: -2 })] },
  { id: "freios", nome: "Freios", opcoes: [op("freios-corrida", "Freios de corrida", 3100, { frenagem: 14 })] },
  { id: "blindagem", nome: "Blindagem", opcoes: [op("blindagem-50", "Blindagem 50%", 5200, { resistencia: 14, aceleracao: -3 }), op("blindagem-100", "Blindagem 100%", 9900, { resistencia: 24, aceleracao: -6, velocidade: -3 })] },
];

export function configOficina(): ConfigMontador {
  const bases = PONTOS.filter((p) => p.categoria === "veiculos-raros" && FICHAS[p.id]?.fotos && dinheiro(FICHAS[p.id].ficha.find(([k]) => k === "Valor de venda")?.[1]))
    .map((p): Base => {
      const f = FICHAS[p.id];
      const preco = dinheiro(f.ficha.find(([k]) => k === "Valor de venda")?.[1]);
      const ficha = f.ficha.filter(([k]) => ["Tipo", "Época", "Lataria", "Lugares", "Custo de registro", "Acesso", "Alarme"].includes(k));
      return { id: p.id, nome: p.nome ?? "Carro", foto: `/midia/r/${p.id}-1.webp`, preco, precoRotulo: "Vale na venda", ficha, onde: f.onde, slug: p.slug, stats: statsExemplo(p.id, ATR_CARRO) };
    })
    .sort((a, b) => (b.preco ?? 0) - (a.preco ?? 0))
    .slice(0, 10);
  return { bases, atributos: ATR_CARRO, slots: SLOTS_CARRO, lojas: lojasDa("oficinas") };
}
