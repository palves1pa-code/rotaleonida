// Dados das prévias do Armeiro e da Oficina (servidor).
// Atributos (0 a 10): GTATracker.gg (uso autorizado; só os que eles marcam como vistos no jogo), não verificados por nós.
// Foto, valor, ficha e onde achar dos carros raros: Map Genie (uso autorizado). Lojas: o nosso mapa.
// Exemplo: acessórios, peças e seus preços. Entram valores reais quando forem coletados.
import raros from "@/public/data/raros.json";
import gtt from "@/data/gtatracker-previa.json";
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
  /** sem foto: silhueta do tipo de arma, ou "carro" */
  icone?: string;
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
  /** de onde vêm os atributos (aparece no selo); sem isso, o selo diz "exemplo" */
  fonteAtributos?: string;
  bases: Base[];
  atributos: Atributo[];
  slots: Slot[];
  lojas: Loja[];
}

type Ficha = { onde: string | null; ficha: [string, string][]; fotos?: number };
const FICHAS = raros as unknown as Record<string, Ficha>;
const dinheiro = (s?: string) => (s ? Number(s.replace(/\D/g, "")) || null : null);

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
  { id: "manuseio", nome: "Manuseio" },
];
const SLOTS_ARMA: Slot[] = [
  { id: "cano", nome: "Cano", opcoes: [op("cano-longo", "Cano longo", 950, { alcance: 12, precisao: 4, manuseio: -6 }), op("cano-curto", "Cano curto", 620, { manuseio: 8, alcance: -6 })] },
  { id: "boca", nome: "Boca do cano", opcoes: [op("supressor", "Supressor", 1200, { alcance: -4, precisao: 2 }), op("compensador", "Compensador", 480, { precisao: 6, manuseio: -2 })] },
  { id: "mira", nome: "Mira", opcoes: [op("holografica", "Holográfica", 700, { precisao: 8 }), op("luneta", "Luneta 4x", 1350, { precisao: 14, alcance: 6, manuseio: -8 })] },
  { id: "laser", nome: "Laser", opcoes: [op("laser-verde", "Laser tático", 520, { precisao: 6, manuseio: 2 })] },
  { id: "empunhadura", nome: "Empunhadura", opcoes: [op("vertical", "Empunhadura vertical", 410, { precisao: 6, manuseio: -3 }), op("angulada", "Empunhadura angulada", 430, { manuseio: 6 })] },
  { id: "carregador", nome: "Carregador", opcoes: [op("estendido", "Carregador estendido", 880, { dano: 4, manuseio: -5 }), op("rapido", "Troca rápida", 760, { manuseio: 6 })] },
  { id: "coronha", nome: "Coronha", opcoes: [op("coronha-leve", "Coronha leve", 390, { manuseio: 8, precisao: -4 }), op("coronha-pesada", "Coronha reforçada", 540, { precisao: 6, manuseio: -4 })] },
];

type ArmaGTT = (typeof gtt)["armas"][number];
const TIPO_ARMA: Record<string, string> = {
  "Assault Rifles": "Fuzil de assalto", Handguns: "Arma de mão", "Machine Guns": "Metralhadora", "Heavy Weapons": "Arma pesada",
  Shotguns: "Espingarda", "Sniper Rifles": "Fuzil de precisão", "Thrown Weapons": "Arremessável", "Melee Weapons": "Corpo a corpo",
};
const MODO: Record<string, string> = { "Full Auto": "Automático", "Semi-Auto": "Semiautomático", "Bolt-Action": "Ferrolho", "Pump-Action": "Pump", "Single Shot": "Tiro único", "Burst": "Rajada" };
function silhuetaDa(a: ArmaGTT) {
  const d = `${a.descricao ?? ""} ${a.nome}`.toLowerCase();
  if (a.tipo === "Assault Rifles") return "fuzis-assalto";
  if (a.tipo === "Sniper Rifles") return "fuzis-precisao";
  if (a.tipo === "Shotguns") return "espingardas";
  if (a.tipo === "Heavy Weapons") return "lancadores";
  if (a.tipo === "Machine Guns") return /belt|light machine|lmg/.test(d) ? "metralhadoras" : "submetralhadoras";
  if (a.tipo === "Handguns") return /revolver|\.357|\.38/.test(d) ? "revolveres" : "pistolas";
  return "corpo-a-corpo";
}
const de10 = (st: Record<string, number | null>, mapa: Record<string, string>) =>
  Object.fromEntries(Object.entries(mapa).map(([k, id]) => [id, Math.round((st[k] ?? 0) * 10)]));

export function configArmeiro(): ConfigMontador {
  const bases = gtt.armas
    .map((a): Base => ({
      id: a.slug,
      nome: a.nome ?? a.slug,
      foto: null,
      icone: silhuetaDa(a),
      preco: null,
      precoRotulo: "Preço da arma: a confirmar",
      ficha: (
        [
          ["Tipo", a.tipo ? TIPO_ARMA[a.tipo] ?? a.tipo : null],
          ["Inspirada em", a.baseado],
          ["Carregador", a.carregador],
          ["Disparo", a.modo ? MODO[a.modo] ?? a.modo : null],
          ["Calibre", a.calibre],
        ] as [string, string | null][]
      ).filter((x): x is [string, string] => !!x[1]),
      onde: null,
      slug: null,
      stats: de10(a.stats, { Damage: "dano", Range: "alcance", Accuracy: "precisao", Handling: "manuseio" }),
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome));
  return { fonteAtributos: "GTATracker", bases, atributos: ATR_ARMA, slots: SLOTS_ARMA, lojas: lojasDa("armas") };
}

// ---------- Oficina ----------
const ATR_CARRO: Atributo[] = [
  { id: "velocidade", nome: "Velocidade" },
  { id: "aceleracao", nome: "Aceleração" },
  { id: "asfalto", nome: "Asfalto" },
  { id: "terra", nome: "Fora de estrada" },
  { id: "resistencia", nome: "Resistência" },
];
const SLOTS_CARRO: Slot[] = [
  { id: "motor", nome: "Motor", opcoes: [op("motor-2", "Motor estágio 2", 4500, { aceleracao: 6, velocidade: 4 }), op("motor-3", "Motor estágio 3", 9800, { aceleracao: 10, velocidade: 7 })] },
  { id: "turbo", nome: "Turbo", opcoes: [op("turbo", "Turbo", 7200, { aceleracao: 8, asfalto: -2 })] },
  { id: "transmissao", nome: "Transmissão", opcoes: [op("cambio-esportivo", "Câmbio esportivo", 3800, { aceleracao: 5, velocidade: 2 })] },
  { id: "escapamento", nome: "Escapamento", opcoes: [op("escape-esportivo", "Escapamento esportivo", 1200, { aceleracao: 2 }), op("escape-titanio", "Escapamento de titânio", 2600, { aceleracao: 3, velocidade: 2 })] },
  { id: "rodas", nome: "Rodas e pneus", opcoes: [op("rodas-esportivas", "Rodas esportivas", 2100, { asfalto: 6 }), op("off-road", "Rodas off-road", 1800, { terra: 9, asfalto: -3 })] },
  { id: "suspensao", nome: "Suspensão", opcoes: [op("suspensao-baixa", "Suspensão rebaixada", 1600, { asfalto: 6, terra: -4 }), op("suspensao-alta", "Suspensão elevada", 1400, { terra: 7, asfalto: -2 })] },
  { id: "freios", nome: "Freios", opcoes: [op("freios-corrida", "Freios de corrida", 3100, { asfalto: 4 })] },
  { id: "blindagem", nome: "Blindagem", opcoes: [op("blindagem-50", "Blindagem 50%", 5200, { resistencia: 12, aceleracao: -3 }), op("blindagem-100", "Blindagem 100%", 9900, { resistencia: 22, aceleracao: -6, velocidade: -2 })] },
];

const CLASSE: Record<string, string> = {
  Sedans: "Sedã", Coupes: "Cupê", Sports: "Esportivo", Super: "Superesportivo", Muscle: "Muscle", "Off-Road": "Off-road", SUVs: "SUV",
  "Pickup Trucks": "Picape", Vans: "Van", Commercial: "Comercial", Industrial: "Industrial", Utility: "Utilitário", Service: "Serviço",
  Motorcycles: "Moto", "Sports Classics": "Clássico esportivo", Convertible: "Conversível", Hatchback: "Hatch", Minivan: "Minivan",
};
const OFICINA: Record<string, string> = { Tuner: "Tuner", "Off-Road": "Off-road", Luxury: "Luxo", Muscle: "Muscle", Lowrider: "Lowrider", "Hot Rod": "Hot rod" };
const sem = (s: string) => s.normalize("NFKD").replace(/[^\w ]/g, "").toLowerCase().split(/\s+/).filter(Boolean);

export function configOficina(): ConfigMontador {
  // carros raros do nosso mapa (Map Genie): foto, valor, ficha e onde achar
  const raros = PONTOS.filter((p) => ["veiculos-raros", "veiculos-randy", "veiculos-moses", "carros-wyman"].includes(p.categoria) && FICHAS[p.id]);
  const doMapa = (nome: string) => {
    const n = sem(nome);
    const modelo = n.at(-1)!;
    return raros
      .filter((p) => {
        const t = sem(p.nome ?? "");
        return t[0] === n[0] && t.includes(modelo);
      })
      .sort((a, b) => (FICHAS[b.id].fotos ?? 0) - (FICHAS[a.id].fotos ?? 0))[0];
  };
  const bases = gtt.veiculos
    .map((v): Base => {
      const p = doMapa(v.nome);
      const f = p && FICHAS[p.id];
      const valor = f ? dinheiro(f.ficha.find(([k]) => k === "Valor de venda")?.[1]) : null;
      const ficha: [string, string][] = (
        [
          ["Classe", v.classe ? CLASSE[v.classe] ?? v.classe : null],
          ["Oficina", v.oficina && v.oficina !== "None" ? OFICINA[v.oficina] ?? v.oficina : "Nenhuma"],
          ["Época", v.era?.replace("s Modern", " · atual").replace("s Classic", " · clássico") ?? null],
          ["Nota de estrada", v.road ? String(v.road) : null],
          ["Nota fora de estrada", v.off ? String(v.off) : null],
          ...((f?.ficha.filter(([k]) => ["Acesso", "Alarme", "Custo de registro"].includes(k)) ?? []) as [string, string][]),
        ] as [string, string | null][]
      ).filter((x): x is [string, string] => !!x[1]);
      return {
        id: v.slug,
        nome: p?.nome ?? v.nome,
        foto: f?.fotos && p ? `/midia/r/${p.id}-1.webp` : null,
        icone: "carro",
        preco: valor,
        precoRotulo: "Vale na venda",
        ficha,
        onde: f?.onde ?? null,
        slug: p?.slug ?? null,
        stats: de10(v.stats, { Speed: "velocidade", Acceleration: "aceleracao", "Asphalt Handling": "asfalto", "Off-Road Handling": "terra", Strength: "resistencia" }),
      };
    })
    // primeiro os que estão no nosso mapa (com foto e onde achar), depois pela nota de estrada
    .sort((a, b) => Number(!!b.foto) - Number(!!a.foto) || (b.stats.velocidade ?? 0) - (a.stats.velocidade ?? 0));
  return { fonteAtributos: "GTATracker", bases, atributos: ATR_CARRO, slots: SLOTS_CARRO, lojas: lojasDa("oficinas") };
}
