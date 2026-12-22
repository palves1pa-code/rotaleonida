// Banco de veículos e armas (páginas /veiculos e /armas, com uma página por item).
// Veículos: data/veiculos.json (GTATracker e GTABase, uso autorizado; fotos do GTA Boss). Armas: data/armas.json
// (GTABase e GTATracker; tipo pela GTA Wiki). Valor de venda e onde achar dos raros: Map Genie (uso autorizado).
import "server-only";
import catalogo from "@/data/veiculos.json";
import dadosArmas from "@/data/armas.json";
import raros from "@/public/data/raros.json";
import { urlFotoVeiculo } from "@/lib/fotoVeiculo";
import { PONTOS } from "@/lib/dados";
import { midia } from "@/lib/site";

/** atributos de 0 a 10 com uma casa (null: ainda não publicado) */
export interface ItemBanco {
  id: string;
  nome: string;
  grupo: string;
  fabricante?: string;
  foto: string | null;
  /** tipo da arma, para a silhueta quando não há foto */
  silhueta?: string;
  standout?: boolean;
  stats: (number | null)[];
  /** linhas de "Especificações": [rótulo, valor] */
  specs: [string, string][];
  /** valor de venda (carros) ou preço na loja (armas) */
  valor: number | null;
  /** número do registro (carros) */
  registro?: number | null;
  onde?: string | null;
  mapa?: string | null;
  inspiracao?: string | null;
  descricao?: string | null;
}

export const ATR_VEICULO = ["Velocidade", "Aceleração", "Asfalto", "Fora de estrada", "Resistência"];
export const ATR_ARMA = ["Dano", "Precisão", "Manuseio", "Alcance"];

type Ficha = { onde: string | null; ficha: [string, string][] };
const FICHAS = raros as unknown as Record<string, Ficha>;
const daFicha = (f: Ficha | undefined, k: string) => f?.ficha.find(([x]) => x === k)?.[1] ?? null;
const dinheiro = (s: string | null) => (s ? Number(s.replace(/\D/g, "")) || null : null);
const de100 = (n: number | undefined) => (n == null ? null : Math.round(n) / 10);

interface V {
  id: string; nome: string; fabricante?: string; classe?: string; standout?: boolean; conjunto?: string; modelo?: string;
  era?: string; ano?: number; massa?: number; marchas?: number; tracao?: string; lugares?: number; inspiracao?: string;
  especialista?: string; stats?: Record<string, number>; road?: number; off?: number; venda?: number; registro?: number;
  registravel?: boolean; regiao?: string; mapa?: string; pontoId?: string; acesso?: string; rastreador?: string; carga?: string;
}

let cacheV: ItemBanco[] | null = null;
export function veiculosBanco(): ItemBanco[] {
  if (cacheV) return cacheV;
  const vs = (catalogo as unknown as { veiculos: V[] }).veiculos;
  cacheV = vs.map((v) => {
    const f = v.pontoId ? FICHAS[v.pontoId] : undefined;
    const st = v.stats && Object.values(v.stats).some((x) => x > 0) ? v.stats : null;
    const specs = (
      [
        ["Fabricante", v.fabricante],
        ["Classe", v.classe],
        ["Conjunto", v.conjunto],
        ["Versão do", v.standout ? v.modelo : null],
        ["Ano do modelo", v.ano ? String(v.ano) : null],
        ["Época", v.era],
        ["Tração", v.tracao],
        ["Marchas", v.marchas ? String(v.marchas) : null],
        ["Lugares", v.lugares ? String(v.lugares) : null],
        ["Massa", v.massa ? `${v.massa.toLocaleString("pt-BR")} kg` : null],
        ["Nota de corrida (asfalto)", v.road ? String(v.road) : null],
        ["Nota de corrida (terra)", v.off ? String(v.off) : null],
        ["Oficina especializada", v.especialista],
        ["Acesso", daFicha(f, "Acesso") ?? v.acesso],
        ["Rastreador", daFicha(f, "Rastreador") ?? v.rastreador],
        ["Espaço de carga", v.carga],
        ["Dá para registrar", v.registravel === false ? "Não" : null],
      ] as [string, string | null | undefined][]
    ).filter((x): x is [string, string] => !!x[1]);
    return {
      id: v.id,
      nome: v.nome,
      grupo: v.classe ?? "Outros",
      fabricante: v.fabricante,
      foto: urlFotoVeiculo(v.id),
      standout: !!v.standout,
      stats: st ? [de100(st.velocidade), de100(st.aceleracao), de100(st.asfalto), de100(st.terra), de100(st.resistencia)] : [null, null, null, null, null],
      specs,
      valor: v.venda ?? dinheiro(daFicha(f, "Valor de venda")),
      registro: v.registro ?? dinheiro(daFicha(f, "Custo de registro")),
      onde: f?.onde ?? (v.regiao ? `Região: ${v.regiao}` : null),
      mapa: v.mapa ?? null,
      inspiracao: v.inspiracao ?? null,
    };
  });
  return cacheV;
}

const TIPO: Record<string, string> = {
  pistolas: "Pistola", revolveres: "Revólver", espingardas: "Espingarda", submetralhadoras: "Submetralhadora",
  "fuzis-assalto": "Fuzil de assalto", "fuzis-taticos": "Fuzil tático", "fuzis-precisao": "Fuzil de precisão",
  metralhadoras: "Metralhadora", lancadores: "Lançador", arremessaveis: "Arremessável", "corpo-a-corpo": "Corpo a corpo",
};
const MODIFICAVEL: Record<string, string> = { sim: "Sim", "so-pintura": "Só pintura", nao: "Não" };

interface A {
  id: string; nome: string; tipo: string; fabricante?: string; inspiradaEm?: string; carregador?: number; preco?: number | null;
  comoObter?: string | null; modificavel?: string; atributos?: Record<string, number>; foto?: string; silhueta?: string;
  mg?: string; status?: string; descricao?: string; original?: string;
}

let cacheA: ItemBanco[] | null = null;
export function armasBanco(): ItemBanco[] {
  if (cacheA) return cacheA;
  const slugMG = new Map(PONTOS.map((p) => [p.id, p.slug]));
  cacheA = (dadosArmas.armas as unknown as A[])
    .filter((a) => a.status !== "a-confirmar")
    .map((a) => {
      const at = a.atributos;
      return {
        id: a.id,
        nome: a.nome,
        grupo: TIPO[a.tipo] ?? a.tipo,
        fabricante: a.fabricante,
        foto: a.foto ? midia(`/midia/armas/${a.id}.webp`) : null,
        silhueta: a.silhueta ?? a.tipo,
        stats: at ? [at.dano ?? null, at.precisao ?? null, at.manuseio ?? null, at.alcance ?? null] : [null, null, null, null],
        specs: (
          [
            ["Fabricante", a.fabricante],
            ["Tipo", TIPO[a.tipo]],
            ["Inspirada em", a.inspiradaEm],
            ["Carregador", a.carregador ? String(a.carregador) : null],
            ["Aceita modificação", a.modificavel ? MODIFICAVEL[a.modificavel] : null],
            ["Nome em inglês", a.original && a.original !== a.nome ? a.original : null],
          ] as [string, string | null | undefined][]
        ).filter((x): x is [string, string] => !!x[1]),
        valor: a.preco ?? null,
        onde: a.comoObter ?? null,
        mapa: (a.mg && slugMG.get(a.mg)) || null,
        inspiracao: a.inspiradaEm ?? null,
        descricao: a.descricao ?? null,
      };
    });
  return cacheA;
}

/** versão leve para a lista (cliente): sem specs longas */
export const resumoLista = (i: ItemBanco) => ({
  id: i.id,
  nome: i.nome,
  grupo: i.grupo,
  foto: i.foto,
  silhueta: i.silhueta,
  standout: i.standout || undefined,
  stats: i.stats,
  valor: i.valor,
  extra: i.specs.find(([k]) => k === "Época" || k === "Carregador")?.[1] ?? null,
});
export type ItemLista = ReturnType<typeof resumoLista>;
