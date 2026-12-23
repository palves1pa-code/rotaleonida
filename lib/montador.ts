// Dados das prévias do Armeiro e da Oficina (servidor).
// Armas: data/armas.json (preço, como obter e atributos do GTABase, uso autorizado; atributos conferidos com o
// GTATracker.gg nas 20 armas que ele publica). Calibre e modo de disparo: GTATracker.
// Atributos dos carros (0 a 10): GTATracker.gg (uso autorizado), não verificados por nós.
// Foto dos carros: GTA Boss (render) e, sem ela, Map Genie. Valor, ficha e onde achar dos raros: Map Genie (uso autorizado). Lojas: o nosso mapa.
// Acessórios das armas: data/armas-acessorios.json, gravados por nós na loja do jogo (só as armas já gravadas).
// Peças dos carros: nenhuma fonte publica as do jogo; a Oficina só lista os encaixes ("em breve").
// Oficina: catálogo de data/veiculos.json (scripts/importar-veiculos.mjs): atributos do GTATracker e da GTABase
// (uso autorizado, com crédito), Standouts e valores da GTABase.
import raros from "@/public/data/raros.json";
import gtt from "@/data/gtatracker-previa.json";
import dadosArmas from "@/data/armas.json";
import acessoriosJogo from "@/data/armas-acessorios.json";
import catalogo from "@/data/veiculos.json";
import { urlFotoVeiculo } from "@/lib/fotoVeiculo";
import { PONTOS } from "./dados";
import { midia } from "@/lib/site";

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
  /** classe (filtro e grupos do comparador) */
  grupo?: string;
  /** versão única de um modelo (Standout) */
  standout?: boolean;
}
/** Peças gravadas na loja do jogo (data/armas-acessorios.json). Efeitos na escala 0 a 10. */
export interface OpcaoJogo {
  nome: string;
  preco?: number;
  aplicado?: boolean;
  nota?: string;
  carregador?: number;
  efeitos?: Record<string, number>;
}
export interface ComponenteJogo {
  id: string;
  nome: string;
  desc?: string;
  total?: number;
  opcoes: OpcaoJogo[];
}
export interface EsteticaJogo {
  paleta?: { nome: string; preco: number }[];
  cores?: { parte: string; desc?: string; acabamentos?: string[]; exemplos?: { nome: string; preco: number }[] }[];
  envelopamento?: { nome: string; preco: number }[];
}
export interface AcessoriosJogo {
  componentes: ComponenteJogo[];
  estetica?: EsteticaJogo;
}
export interface Loja {
  nome: string;
  slug: string;
  onde: string | null;
}
export interface ConfigMontador {
  /** de onde vêm os atributos (aparece no selo); sem isso, o selo diz "exemplo" */
  fonteAtributos?: string;
  /** texto do selo das peças e dos preços delas (padrão: "exemplo") */
  seloPecas?: string;
  bases: Base[];
  atributos: Atributo[];
  slots: Slot[];
  lojas: Loja[];
  /** acessórios conferidos no jogo, por id da base (só no Armeiro) */
  acessorios?: Record<string, AcessoriosJogo>;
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
// encaixes que a loja do jogo mostra (sem preço: cada arma tem os seus, em data/armas-acessorios.json)
const SLOTS_ARMA: Slot[] = Object.entries(acessoriosJogo.componentesDoJogo).map(([id, nome]) => ({ id, nome, opcoes: [] }));
const NOMES_COMP = acessoriosJogo.componentesDoJogo as Record<string, string>;
const ACESSORIOS: Record<string, AcessoriosJogo> = Object.fromEntries(
  Object.entries(acessoriosJogo.armas as Record<string, { componentes: Omit<ComponenteJogo, "nome">[]; estetica?: EsteticaJogo }>).map(
    ([id, a]) => [id, { ...a, componentes: a.componentes.map((c) => ({ ...c, nome: NOMES_COMP[c.id] ?? c.id })) }],
  ),
);

type ArmaGTT = (typeof gtt)["armas"][number];
const MODO: Record<string, string> = { "Full Auto": "Automático", "Semi-Auto": "Semiautomático", "Bolt-Action": "Ferrolho", "Pump-Action": "Pump", "Single Shot": "Tiro único", "Burst": "Rajada" };
const de10 = (st: Record<string, number | null>, mapa: Record<string, string>) =>
  Object.fromEntries(Object.entries(mapa).map(([k, id]) => [id, Math.round((st[k] ?? 0) * 10)]));
const TIPO: Record<string, string> = {
  pistolas: "Pistola", revolveres: "Revólver", espingardas: "Espingarda", submetralhadoras: "Submetralhadora",
  "fuzis-assalto": "Fuzil de assalto", "fuzis-taticos": "Fuzil tático", "fuzis-precisao": "Fuzil de precisão",
  metralhadoras: "Metralhadora", lancadores: "Lançador", arremessaveis: "Arremessável", "corpo-a-corpo": "Corpo a corpo",
};
const MODIFICAVEL: Record<string, string> = { sim: "Sim", "so-pintura": "Só pintura", nao: "Não" };

export function configArmeiro(): ConfigMontador {
  const GTT = new Map<string, ArmaGTT>(gtt.armas.map((a) => [a.slug, a]));
  const slugMG = new Map(PONTOS.map((p) => [p.id, p.slug]));
  const bases = dadosArmas.armas
    .filter((a) => a.atributos)
    .map((a): Base => {
      const g = GTT.get(a.id);
      return {
        id: a.id,
        nome: a.nome,
        foto: "foto" in a && a.foto ? midia(`/midia/armas/${a.id}.webp`) : null,
        icone: a.silhueta ?? a.tipo,
        preco: a.preco ?? null,
        precoRotulo: !a.preco ? "Preço da arma: a confirmar" : "precoConferidoNoJogo" in a && a.precoConferidoNoJogo ? "Preço na loja (conferido no jogo)" : "Preço na loja (GTABase)",
        ficha: (
          [
            // tipo do nosso catálogo (GTA Wiki e GTABase), igual ao do Arsenal
            ["Tipo", TIPO[a.tipo] ?? null],
            ["Fabricante", a.fabricante ?? null],
            ["Inspirada em", a.inspiradaEm ?? null],
            ["Carregador", a.carregador ? String(a.carregador) : null],
            ["Disparo", g?.modo ? MODO[g.modo] ?? g.modo : null],
            ["Calibre", g?.calibre ?? null],
            ["Aceita modificação", a.modificavel ? MODIFICAVEL[a.modificavel] : null],
            ["Fonte dos atributos", "atributosConferidosNoJogo" in a && a.atributosConferidosNoJogo ? "Conferidos no jogo" : a.atributosFonteUnica ? "só GTABase" : "GTABase e GTATracker"],
          ] as [string, string | null][]
        ).filter((x): x is [string, string] => !!x[1]),
        onde: a.comoObter ?? null,
        slug: (a.mg && slugMG.get(a.mg)) || null,
        stats: de10(a.atributos ?? {}, { dano: "dano", alcance: "alcance", precisao: "precisao", manuseio: "manuseio" }),
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome));
  return { fonteAtributos: "GTABase e GTATracker", bases, atributos: ATR_ARMA, slots: SLOTS_ARMA, lojas: lojasDa("armas"), acessorios: ACESSORIOS };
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

interface VeiculoCatalogo {
  id: string;
  nome: string;
  classe?: string;
  standout?: boolean;
  conjunto?: string;
  modelo?: string;
  especialista?: string;
  era?: string;
  lugares?: number;
  tracao?: string;
  inspiracao?: string;
  acesso?: string;
  rastreador?: string;
  registravel?: boolean;
  venda?: number;
  registro?: number;
  regiao?: string;
  stats?: Record<string, number>;
  road?: number;
  off?: number;
  /** nota fora de estrada da GTABase quando diverge do GTATracker */
  offAlt?: number;
  fonteStats?: string;
  pontoId?: string;
  mapa?: string;
}
// veículos sem atributos de direção (barcos, aeronaves, bicicletas) ficam só no catálogo
const FORA_DA_OFICINA = new Set(["Barco", "Avião", "Helicóptero", "Aeronave", "Bicicleta"]);
const $ = (n: number) => `$${n.toLocaleString("pt-BR")}`;

export function configOficina(): ConfigMontador {
  const veiculos = (catalogo as unknown as { veiculos: VeiculoCatalogo[] }).veiculos;
  const bases = veiculos
    // modelos com atributos + Standouts que já estão no mapa (o resto dos Standouts fica no catálogo, mais leve no celular)
    .filter((v) => v.stats && Object.values(v.stats).some((x) => x > 0) && !FORA_DA_OFICINA.has(v.classe ?? "") && (!v.standout || v.mapa))
    .map((v): Base => {
      const f = v.pontoId ? FICHAS[v.pontoId] : undefined;
      const daFicha = (k: string) => f?.ficha.find(([x]) => x === k)?.[1] ?? null;
      const valor = v.venda ?? dinheiro(daFicha("Valor de venda") ?? undefined);
      const registro = v.registro != null ? $(v.registro) : daFicha("Custo de registro") ?? (v.registravel === false ? "Não dá" : null);
      const ficha: [string, string][] = (
        [
          ["Classe", v.classe ?? null],
          ["Conjunto", v.conjunto ?? null],
          ["Versão do", v.standout ? v.modelo ?? null : null],
          ["Oficina", v.especialista ?? "Nenhuma"],
          ["Época", v.era ?? null],
          ["Lugares", v.lugares ? String(v.lugares) : null],
          ["Tração", v.tracao?.replace("Tração ", "") ?? null],
          ["Inspirado em", v.inspiracao ?? null],
          ["Nota de estrada", v.road ? String(v.road) : null],
          ["Nota fora de estrada", v.off ? (v.offAlt ? `${v.off} (GTABase: ${v.offAlt})` : String(v.off)) : null],
          ["Custo de registro", registro],
          ["Acesso", daFicha("Acesso") ?? v.acesso ?? null],
          ["Rastreador", daFicha("Rastreador") ?? v.rastreador ?? null],
        ] as [string, string | null][]
      ).filter((x): x is [string, string] => !!x[1]);
      return {
        id: v.id,
        nome: v.nome,
        foto: urlFotoVeiculo(v.id) ?? (f?.fotos && v.pontoId ? midia(`/midia/r/${v.pontoId}-1.webp`) : null),
        icone: "carro",
        preco: valor,
        precoRotulo: "Vale na venda",
        ficha,
        onde: f?.onde ?? (v.regiao ? `Região: ${v.regiao} (ainda sem ponto exato no mapa)` : null),
        slug: v.mapa ?? null,
        stats: v.stats ?? {},
        grupo: v.classe ?? "Outros",
        standout: !!v.standout,
      };
    })
    // primeiro os que têm foto, depois os que estão no nosso mapa, depois pela velocidade
    .sort((a, b) => Number(!!b.foto) - Number(!!a.foto) || Number(!!b.slug) - Number(!!a.slug) || (b.stats.velocidade ?? 0) - (a.stats.velocidade ?? 0));
  return { fonteAtributos: "GTATracker e GTABase", bases, atributos: ATR_CARRO, slots: SLOTS_CARRO, lojas: lojasDa("oficinas") };
}
