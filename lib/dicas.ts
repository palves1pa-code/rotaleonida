// Páginas que respondem perguntas (/dicas/[slug] e /en/tips/[slug]).
// Tudo calculado dos dados do mapa: nada de número inventado.
import "server-only";
import { GRUPO_POR_ID } from "./categorias";
import { PONTOS } from "./dados";
import { CATEGORIAS_GUIA } from "./guias";
import { emIngles, fichaDoItem, fotosDoItem, fichaEn, nomeCategoriaEn, temItem, urlItem, urlItemEn } from "./itens";
import type { Ponto } from "./tipos";
import carrosFilme from "@/data/carros-filme.json";
import dadosArmas from "@/data/armas.json";
import { COLECOES, GRUPOS_COLECOES, urlColecao, urlColecaoEn } from "./colecoes";
import { CAPITULOS, PERDIVEIS_EN, PRINCIPAIS, SECUNDARIAS, missaoPorId } from "./missoes-guia";

export type Idioma = "pt" | "en";
export type Linha = { nome: string; url: string | null; celulas: string[]; foto?: string | null };
export type Secao = {
  titulo: string;
  texto?: string;
  colunas?: string[];
  linhas?: Linha[];
  links?: { nome: string; url: string; nota?: string }[];
  rota?: { titulo: string; url: string };
};
export type Dica = {
  slug: string;
  slugEn: string;
  titulo: Record<Idioma, string>;
  descricao: Record<Idioma, string>;
  intro: Record<Idioma, string>;
  secoes: (i: Idioma) => Secao[];
  faq: (i: Idioma) => [string, string][];
};

// ---------- ajudantes ----------
const daCategoria = (...ids: string[]) => PONTOS.filter((p) => ids.includes(p.categoria) && temItem(p));
const campo = (p: Ponto, k: string) => fichaEn(p)?.ficha.find(([c]) => c === k)?.[1] ?? null;
const campoPt = (p: Ponto, rotulo: string) => fichaDoItem(p)?.ficha.find(([c]) => c === rotulo)?.[1] ?? null;
/** "$500 - $2,000" -> 2000 (o maior valor citado) */
const dinheiro = (v: string | null) => {
  const n = (v ?? "").match(/\$[\d,]+/g)?.map((x) => Number(x.replace(/[$,]/g, ""))) ?? [];
  return n.length ? Math.max(...n) : 0;
};
const fmt = (n: number, i: Idioma) => "$" + n.toLocaleString(i === "en" ? "en-US" : "pt-BR");
/** "$500 - $2,000" no formato do idioma */
const faixa = (v: string | null, i: Idioma) => (v ?? "—").replace(/\$([\d,]+)/g, (_, n: string) => fmt(Number(n.replace(/,/g, "")), i));
const nome = (p: Ponto, i: Idioma) => (i === "en" ? fichaEn(p).nome : (p.nome ?? ""));
const url = (p: Ponto, i: Idioma) => (i === "en" ? urlItemEn(p) : urlItem(p));
const lugar = (p: Ponto) => [...new Set([p.bairro, p.regiao].filter(Boolean))].join(", ") || "Leonida";
const rota = (titulo: string, lista: Ponto[], i: Idioma) =>
  `/?rota=${lista.map((p) => p.slug).join(",")}&titulo=${encodeURIComponent(titulo)}${i === "en" ? "&lang=en" : ""}`;
const linha = (p: Ponto, i: Idioma, celulas: string[]): Linha => ({ nome: nome(p, i), url: url(p, i), celulas, foto: fotosDoItem(p)[0] ?? null });
const L = (i: Idioma, pt: string, en: string) => (i === "en" ? en : pt);

const CARROS = ["veiculos-raros", "veiculos-randy", "veiculos-moses"];
const carrosPorValor = () => daCategoria(...CARROS).sort((a, b) => dinheiro(campo(b, "Sell Value")) - dinheiro(campo(a, "Sell Value")));
const lojasPorValor = () =>
  daCategoria("lojas-assalto")
    .filter((p) => campo(p, "Take Value"))
    .sort((a, b) => dinheiro(campo(b, "Take Value")) - dinheiro(campo(a, "Take Value")));
const drones = () => daCategoria("drones").sort((a, b) => dinheiro(campo(b, "Reward")) - dinheiro(campo(a, "Reward")));
const garagens = () => daCategoria("garagens").filter((p) => campo(p, "Price")).sort((a, b) => dinheiro(campo(a, "Price")) - dinheiro(campo(b, "Price")));
const armas = () => daCategoria("armas-unicas").filter((p) => campo(p, "Price")).sort((a, b) => dinheiro(campo(b, "Price")) - dinheiro(campo(a, "Price")));

// ---------- ranking de armas (atributos de 0 a 10, data/armas.json) ----------
type Atrib = "dano" | "precisao" | "alcance" | "manuseio";
type ArmaAtrib = { nome: string; tipo: string; preco: number | null; atributos: Record<Atrib, number>; atributosFonteUnica?: boolean };
const ARMAS_ATRIB = (dadosArmas.armas as unknown as ArmaAtrib[]).filter((a) => a.atributos);
const TIPO_ARMA = Object.fromEntries(dadosArmas.tipos.map((t) => [t.id, t])) as Record<string, { nome: string; original: string }>;
const tipoArma = (id: string, i: Idioma) => (i === "en" ? TIPO_ARMA[id]?.original : TIPO_ARMA[id]?.nome) ?? id;
const ATRIB: [Atrib, string, string][] = [
  ["dano", "dano", "damage"],
  ["precisao", "precisão", "accuracy"],
  ["alcance", "alcance", "range"],
  ["manuseio", "manuseio", "handling"],
];
const nota = (n: number, i: Idioma) => n.toLocaleString(i === "en" ? "en-US" : "pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const somaAtrib = (a: ArmaAtrib) => a.atributos.dano + a.atributos.precisao + a.atributos.alcance + a.atributos.manuseio;
const linhaArma = (a: ArmaAtrib, i: Idioma, valor: string): Linha => ({
  nome: a.nome + (a.atributosFonteUnica ? " *" : ""),
  url: null,
  celulas: [tipoArma(a.tipo, i), valor, a.preco ? fmt(a.preco, i) : "—"],
});

const tabelaCarros = (lista: Ponto[], i: Idioma): Secao => ({
  titulo: "",
  colunas: [L(i, "Veículo", "Vehicle"), L(i, "Valor de venda", "Sell value"), L(i, "Tipo", "Type"), L(i, "Onde", "Where")],
  linhas: lista.map((p) =>
    linha(p, i, [
      campo(p, "Sell Value") ? fmt(dinheiro(campo(p, "Sell Value")), i) : "—",
      (i === "en" ? campo(p, "Type") : campoPt(p, "Tipo")) ?? "—",
      lugar(p),
    ]),
  ),
});


// ---------- carros de filme ----------
type CarroFilme = { id: string; grupo: "filme" | "real"; lembra: Record<Idioma, string>; pontos: Ponto[] };
const porSlug = (slug: string) => PONTOS.find((p) => p.slug === slug && temItem(p));
/** Semelhança é leitura nossa; localização e acesso vêm dos dados do mapa (data/carros-filme.json, também usado na Oficina e na aba Rotas) */
export const CARROS_FILME: CarroFilme[] = (carrosFilme as { id: string; grupo: CarroFilme["grupo"]; lembra: Record<Idioma, string>; slugs: string[] }[])
  .map((c) => ({ id: c.id, grupo: c.grupo, lembra: c.lembra, pontos: c.slugs.map(porSlug).filter((p): p is Ponto => Boolean(p)) }))
  .filter((c) => c.pontos.length);

// ---------- missões ----------
const nomeCapitulo = (c: (typeof CAPITULOS)[number], i: Idioma) =>
  i === "en" ? (c.numero === 0 ? "Prologue" : `${c.titulo.split(":")[0].replace("Capítulo", "Chapter")}: ${c.original ?? ""}`) : c.titulo;
const nomeMissao = (m: (typeof PRINCIPAIS)[number], i: Idioma) => (i === "en" ? (m.original ?? m.titulo) : m.titulo);
const textoPerdivel = (t: string, i: Idioma) => (i === "en" ? (PERDIVEIS_EN[t] ?? t) : t);
const ABA_HISTORIA = (i: Idioma) => `/?aba=historia${i === "en" ? "&lang=en" : ""}`;

// ---------- as páginas ----------
export const DICAS: Dica[] = [
  {
    slug: "como-ganhar-dinheiro-gta-6",
    slugEn: "how-to-make-money-gta-6",
    titulo: { pt: "Como ganhar dinheiro no GTA 6: assaltos, carros e corridas", en: "How to make money in GTA 6: robberies, cars and races" },
    descricao: {
      pt: "Onde ganhar dinheiro em Leonida, com valores: lojas que mais rendem no assalto, carros raros que valem mais, corridas de drone com prêmio, cofres e caixas eletrônicos.",
      en: "Where to make money in Leonida, with real numbers: the most profitable stores to rob, the rare cars worth the most, drone races with rewards, safes and ATMs.",
    },
    intro: {
      pt: "As formas de ganhar dinheiro que estão no mapa, com os valores de cada uma. Toque em um item para ver onde fica, ou abra a rota pronta no mapa.",
      en: "Every money-making spot on the map, with how much each one pays. Tap an item to see where it is, or open the ready-made route on the map.",
    },
    secoes: (i) => {
      const lojas = lojasPorValor();
      const carros = carrosPorValor();
      const dr = drones();
      const rebocaveis = PONTOS.filter((p) => p.categoria === "caixas-eletronicos" && /rebocável/i.test(p.nome ?? "")).length;
      return [
        {
          titulo: L(i, "Lojas que mais rendem no assalto", "Most profitable stores to rob"),
          texto: L(
            i,
            `${lojas.length} lojas têm o valor do roubo informado. Estas são as que mais rendem (valor máximo do caixa).`,
            `${lojas.length} stores have a known take value. These pay the most (maximum take).`,
          ),
          colunas: [L(i, "Loja", "Store"), L(i, "Valor do roubo", "Take value"), L(i, "Segurança", "Security"), L(i, "Onde", "Where")],
          linhas: lojas.slice(0, 15).map((p) =>
            linha(p, i, [
              faixa(campo(p, "Take Value"), i),
              (i === "en" ? campo(p, "Security") : campoPt(p, "Segurança")) ?? "—",
              lugar(p),
            ]),
          ),
          rota: { titulo: L(i, "Rota das lojas que mais rendem", "Route: most profitable stores"), url: rota(L(i, "Lojas que mais rendem", "Most profitable stores"), lojas.slice(0, 10), i) },
        },
        {
          ...tabelaCarros(carros.slice(0, 10), i),
          titulo: L(i, "Carros raros que valem mais na venda", "Rare cars worth the most"),
          texto: L(i, "Roube e venda: estes são os 10 de maior valor de venda.", "Steal and sell: these 10 have the highest sell value."),
          rota: { titulo: L(i, "Rota dos 10 carros mais valiosos", "Route: 10 most valuable cars"), url: rota(L(i, "Carros mais valiosos", "Most valuable cars"), carros.slice(0, 10), i) },
        },
        {
          titulo: L(i, "Corridas de drone com prêmio", "Drone races with rewards"),
          colunas: [L(i, "Corrida", "Race"), L(i, "Prêmio", "Reward"), L(i, "Tempo-alvo", "Par time"), L(i, "Onde", "Where")],
          linhas: dr.slice(0, 10).map((p) => linha(p, i, [campo(p, "Reward") ? fmt(dinheiro(campo(p, "Reward")), i) : "—", campo(p, "Par Time") ?? "—", lugar(p)])),
        },
        {
          titulo: L(i, "Mais formas de ganhar dinheiro", "More ways to make money"),
          links: [
            { nome: L(i, "Cofres", "Safes"), url: i === "en" ? "/en/guide/cofres" : "/guia/cofres", nota: `${daCategoria("cofres").length}` },
            {
              nome: L(i, "Caixas eletrônicos rebocáveis", "Towable ATMs"),
              url: `/?categoria=caixas-eletronicos${i === "en" ? "&lang=en" : ""}`,
              nota: `${rebocaveis}`,
            },
            { nome: L(i, "Laboratórios", "Labs"), url: i === "en" ? "/en/guide/laboratorios" : "/guia/laboratorios", nota: `${daCategoria("laboratorios").length}` },
            { nome: L(i, "Tesouros e naufrágios", "Treasure and shipwrecks"), url: i === "en" ? "/en/guide/tesouro" : "/guia/tesouro", nota: `${daCategoria("tesouro").length}` },
            { nome: L(i, "Dobrões de ouro", "Gold doubloons"), url: i === "en" ? "/en/guide/dobroes" : "/guia/dobroes", nota: `${daCategoria("dobroes").length}` },
            { nome: L(i, "Dinheiro e armas que dá para perder nas missões", "Cash and weapons you can miss in missions"), url: i === "en" ? "/en/tips/gta-6-missables" : "/dicas/perdiveis-gta-6" },
          ],
        },
      ];
    },
    faq: (i) => {
      const l = lojasPorValor()[0];
      const c = carrosPorValor()[0];
      const d = drones()[0];
      return [
        [
          L(i, "Qual loja rende mais no assalto no GTA 6?", "Which store pays the most to rob in GTA 6?"),
          L(i, `${nome(l, i)}, em ${lugar(l)}: ${faixa(campo(l, "Take Value"), i)} de valor do roubo.`, `${nome(l, i)}, in ${lugar(l)}: ${faixa(campo(l, "Take Value"), i)} take value.`),
        ],
        [
          L(i, "Qual carro raro vale mais na venda?", "Which rare car sells for the most?"),
          L(i, `${nome(c, i)}, em ${lugar(c)}: vende por ${fmt(dinheiro(campo(c, "Sell Value")), i)}.`, `${nome(c, i)}, in ${lugar(c)}: sells for ${fmt(dinheiro(campo(c, "Sell Value")), i)}.`),
        ],
        [
          L(i, "Qual corrida de drone paga mais?", "Which drone race pays the most?"),
          L(i, `${nome(d, i)}: prêmio de ${fmt(dinheiro(campo(d, "Reward")), i)}.`, `${nome(d, i)}: ${fmt(dinheiro(campo(d, "Reward")), i)} reward.`),
        ],
      ];
    },
  },
  {
    slug: "carros-raros-gta-6",
    slugEn: "rare-cars-gta-6",
    titulo: { pt: "Carros raros do GTA 6: todos, com valor de venda e onde achar", en: "GTA 6 rare cars: every one, with sell value and location" },
    descricao: {
      pt: "Lista de todos os veículos raros de Leonida em ordem de valor de venda, com tipo, local, veículos do Randy e do Moses e os carros abandonados do Wyman.",
      en: "Every rare vehicle in Leonida sorted by sell value, with type and location, plus Randy's and Moses' vehicles and Wyman's abandoned cars.",
    },
    intro: {
      pt: "Todos os veículos raros mapeados, do mais valioso ao mais barato. Toque no nome para ver onde fica, com foto.",
      en: "Every mapped rare vehicle, from most to least valuable. Tap a name to see where it is, with photos.",
    },
    secoes: (i) => {
      const todos = carrosPorValor();
      const wyman = daCategoria("carros-wyman");
      return [
        {
          ...tabelaCarros(todos, i),
          titulo: L(i, `Os ${todos.length} veículos raros, por valor de venda`, `All ${todos.length} rare vehicles by sell value`),
          rota: { titulo: L(i, "Rota dos 10 mais valiosos", "Route: 10 most valuable"), url: rota(L(i, "Carros mais valiosos", "Most valuable cars"), todos.slice(0, 10), i) },
        },
        {
          titulo: L(i, "Carros abandonados do Wyman", "Wyman's abandoned cars"),
          linhas: wyman.map((p) => linha(p, i, [lugar(p)])),
          colunas: [L(i, "Carro", "Car"), L(i, "Onde", "Where")],
          rota: { titulo: L(i, "Rota dos carros do Wyman", "Route: Wyman's cars"), url: rota("Wyman", wyman, i) },
        },
        {
          titulo: L(i, "Mais sobre carros", "More about cars"),
          links: [
            { nome: L(i, "Carros de filme e supercarros da vida real", "Movie cars and real-life supercars"), url: i === "en" ? "/en/tips/movie-cars-gta-6" : "/dicas/carros-de-filme-gta-6" },
            { nome: L(i, "Garagens à venda", "Garages for sale"), url: i === "en" ? "/en/tips/garages-for-sale-gta-6" : "/dicas/garagens-a-venda-gta-6" },
            { nome: L(i, "Pfister Growler rosa da Vanessa (perdível)", "Vanessa's pink Pfister Growler (missable)"), url: i === "en" ? "/en/tips/gta-6-missables" : "/dicas/perdiveis-gta-6" },
          ],
        },
      ];
    },
    faq: (i) => {
      const todos = carrosPorValor();
      const c = todos[0];
      return [
        [L(i, "Quantos carros raros tem no GTA 6?", "How many rare cars are in GTA 6?"), L(i, `${todos.length} veículos raros estão mapeados (incluindo os do Randy e do Moses).`, `${todos.length} rare vehicles are mapped (including Randy's and Moses').`)],
        [L(i, "Qual o carro raro mais valioso?", "What is the most valuable rare car?"), `${nome(c, i)} (${fmt(dinheiro(campo(c, "Sell Value")), i)}), ${lugar(c)}.`],
      ];
    },
  },
  {
    slug: "garagens-a-venda-gta-6",
    slugEn: "garages-for-sale-gta-6",
    titulo: { pt: "Garagens à venda no GTA 6: preços, vagas e onde ficam", en: "GTA 6 garages for sale: prices, spots and locations" },
    descricao: {
      pt: "Todas as garagens à venda em Leonida, da mais barata à mais cara, com número de vagas e endereço no mapa.",
      en: "Every garage for sale in Leonida, from cheapest to most expensive, with parking spots and map location.",
    },
    intro: {
      pt: "Onde comprar garagem para guardar seus carros, em ordem de preço.",
      en: "Where to buy a garage to store your cars, sorted by price.",
    },
    secoes: (i) => {
      const g = garagens();
      return [
        {
          titulo: L(i, "Garagens por preço", "Garages by price"),
          colunas: [L(i, "Garagem", "Garage"), L(i, "Preço", "Price"), L(i, "Vagas", "Spots"), L(i, "Onde", "Where")],
          linhas: g.map((p) => linha(p, i, [fmt(dinheiro(campo(p, "Price")), i), campo(p, "Parking Spots") ?? "—", lugar(p)])),
          rota: { titulo: L(i, "Rota pelas garagens", "Route through the garages"), url: rota(L(i, "Garagens à venda", "Garages for sale"), g.slice(0, 12), i) },
        },
      ];
    },
    faq: (i) => {
      const g = garagens();
      const barata = g[0];
      return [
        [L(i, "Qual a garagem mais barata do GTA 6?", "What is the cheapest garage in GTA 6?"), `${nome(barata, i)}: ${fmt(dinheiro(campo(barata, "Price")), i)}, ${lugar(barata)}.`],
        [L(i, "Quantas garagens dá para comprar?", "How many garages can you buy?"), L(i, `${daCategoria("garagens").length} garagens estão mapeadas; ${g.length} com preço conhecido.`, `${daCategoria("garagens").length} garages are mapped; ${g.length} with a known price.`)],
      ];
    },
  },
  {
    slug: "armas-unicas-gta-6",
    slugEn: "unique-weapons-gta-6",
    titulo: { pt: "Armas únicas do GTA 6: todas as variantes, preços e onde comprar", en: "GTA 6 unique weapons: every variant, price and where to buy" },
    descricao: {
      pt: "Todas as variantes únicas de armas de Leonida, com preço e onde encontrar cada uma.",
      en: "Every unique weapon variant in Leonida, with price and where to find each one.",
    },
    intro: { pt: "As variantes únicas de armas, da mais cara à mais barata.", en: "Unique weapon variants, from most to least expensive." },
    secoes: (i) => [
      {
        titulo: L(i, "Armas únicas por preço", "Unique weapons by price"),
        colunas: [L(i, "Arma", "Weapon"), L(i, "Preço", "Price"), L(i, "Onde", "Where")],
        linhas: armas().map((p) => linha(p, i, [fmt(dinheiro(campo(p, "Price")), i), lugar(p)])),
      },
    ],
    faq: (i) => {
      const a = armas();
      return [
        [L(i, "Quantas armas únicas tem no GTA 6?", "How many unique weapons are in GTA 6?"), L(i, `${daCategoria("armas-unicas").length} variantes estão mapeadas.`, `${daCategoria("armas-unicas").length} variants are mapped.`)],
        [L(i, "Qual a arma única mais cara?", "What is the most expensive unique weapon?"), `${nome(a[0], i)}: ${fmt(dinheiro(campo(a[0], "Price")), i)}.`],
      ];
    },
  },
  {
    slug: "todos-os-colecionaveis-gta-6",
    slugEn: "all-collectibles-gta-6",
    titulo: { pt: "Todos os colecionáveis do GTA 6: quantos são e onde achar", en: "All GTA 6 collectibles: how many there are and where to find them" },
    descricao: {
      pt: "Quantos colecionáveis e atividades existem em Leonida: cartas, meteoritos, flamingos, dobrões, saltos e mais, com checklist de cada um.",
      en: "How many collectibles and activities there are in Leonida: trading cards, meteorites, flamingos, doubloons, stunt jumps and more, with a checklist for each.",
    },
    intro: {
      pt: "Cada tipo de colecionável e atividade, com o total e o checklist para marcar o que já achou.",
      en: "Every type of collectible and activity, with the total and a checklist to mark what you found.",
    },
    secoes: (i) => {
      const porGrupo = new Map<string, typeof CATEGORIAS_GUIA>();
      for (const c of CATEGORIAS_GUIA) porGrupo.set(c.grupo, [...(porGrupo.get(c.grupo) ?? []), c]);
      return [...porGrupo.entries()].map(([g, cats]) => ({
        titulo: i === "en" ? (emIngles(GRUPO_POR_ID[g].nome) ?? GRUPO_POR_ID[g].nome) : GRUPO_POR_ID[g].nome,
        links: cats
          .map((c) => ({ c, n: PONTOS.filter((p) => p.categoria === c.id).length }))
          .sort((a, b) => b.n - a.n)
          .map(({ c, n }) => ({ nome: i === "en" ? nomeCategoriaEn(c.id) : c.nome, url: i === "en" ? `/en/guide/${c.id}` : `/guia/${c.id}`, nota: `${n}` })),
      })).concat(
        GRUPOS_COLECOES.map((g) => ({
          titulo: L(i, `Coleções com mapa e fotos: ${g.titulo.toLowerCase()}`, `Collections with map and photos: ${g.tituloEn.toLowerCase()}`),
          links: g.lista.map((c) => ({ nome: i === "en" ? c.nomeEn : c.nome, url: i === "en" ? urlColecaoEn(c) : urlColecao(c), nota: `${c.itens.length}` })),
        })),
      );
    },
    faq: (i) => {
      const n = (id: string) => PONTOS.filter((p) => p.categoria === id).length;
      return [
        [L(i, "Quantas cartas colecionáveis tem no GTA 6?", "How many trading cards are in GTA 6?"), `${n("cartas")}.`],
        [L(i, "Quantos meteoritos tem no GTA 6?", "How many meteorites are in GTA 6?"), `${n("meteoritos")}.`],
        [L(i, "Quantos flamingos de cocaína tem no GTA 6?", "How many cocaine flamingos are in GTA 6?"), `${n("flamingos")}.`],
        [L(i, "Quantos saltos de dublê tem no GTA 6?", "How many stunt jumps are in GTA 6?"), `${n("saltos")}.`],
      ];
    },
  },
  {
    slug: "lugares-reais-no-gta-6",
    slugEn: "real-places-in-gta-6",
    titulo: { pt: "Lugares reais da Flórida no GTA 6: pontos turísticos de Leonida", en: "Real Florida places in GTA 6: Leonida landmarks and their real counterparts" },
    descricao: {
      pt: "Os pontos turísticos de Leonida e o lugar real da Flórida em que cada um se inspira, com endereço.",
      en: "Leonida's landmarks and the real Florida place each one is based on, with address.",
    },
    intro: {
      pt: "Leonida é a versão do jogo para a Flórida. Aqui estão os marcos do mapa e o lugar real equivalente.",
      en: "Leonida is the game's take on Florida. Here are the map's landmarks and their real-world counterparts.",
    },
    secoes: (i) => {
      const lista = PONTOS.filter((p) => p.lugarReal?.nome && p.nome && !/\?/.test(p.nome) && !/fict/i.test(p.lugarReal.nome) && !p.status.naoConfirmado && (p.categoria === "pontos-turisticos" || p.categoria === "atracoes" || p.categoria === "parques"))
        .sort((a, b) => Number(b.categoria === "pontos-turisticos") - Number(a.categoria === "pontos-turisticos"))
        .slice(0, 60);
      return [
        {
          titulo: L(i, "Jogo × vida real", "Game vs real life"),
          colunas: [L(i, "No jogo", "In the game"), L(i, "Na vida real", "In real life"), L(i, "Onde no jogo", "Where in game")],
          linhas: lista.map((p) => ({
            nome: p.nome!,
            url: i === "en" ? `/?p=${p.slug}&lang=en` : p.temPagina ? `/local/${p.slug}` : `/?p=${p.slug}`,
            celulas: [[p.lugarReal!.nome, p.lugarReal!.endereco].filter(Boolean).join(", "), lugar(p)],
          })),
          rota: i === "pt" ? { titulo: "Mais lugares por cidade real", url: "/inspirado-em" } : undefined,
        },
      ];
    },
    faq: (i) => {
      const n = PONTOS.filter((p) => p.lugarReal?.nome).length;
      return [
        [L(i, "O GTA 6 se passa em qual lugar real?", "Where is GTA 6 set in real life?"), L(i, "Leonida é baseada na Flórida, e Vice City em Miami.", "Leonida is based on Florida, and Vice City on Miami.")],
        [L(i, "Quantos lugares do GTA 6 têm equivalente real identificado?", "How many GTA 6 places have an identified real counterpart?"), L(i, `${n} lugares no mapa.`, `${n} places on the map.`)],
      ];
    },
  },
  {
    slug: "carros-de-filme-gta-6",
    slugEn: "movie-cars-gta-6",
    titulo: { pt: "Carros de filme no GTA 6: Christine, Caça-Fantasmas e onde achar cada um", en: "Movie cars in GTA 6: Christine, Ghostbusters and where to find each one" },
    descricao: {
      pt: "Os carros do GTA 6 que lembram carros famosos de filmes e séries, e os supercarros reais que o jogo recriou, com o lugar exato no mapa e o que precisa para pegar.",
      en: "GTA 6 cars that look like famous movie and TV cars, plus the real supercars the game recreated, with their exact map location and what you need to take them.",
    },
    intro: {
      pt: "Carros de Leonida que lembram clássicos do cinema e da TV, e os supercarros da vida real que ganharam versão no jogo. A semelhança é a nossa leitura de fã: os nomes do jogo são outros. Toque em um carro para ver onde fica.",
      en: "Leonida cars that look like movie and TV classics, plus the real-world supercars that got an in-game version. The resemblance is our fan reading: the in-game names are different. Tap a car to see where it is.",
    },
    secoes: (i) => {
      const filme = CARROS_FILME.filter((c) => c.grupo === "filme");
      const reais = CARROS_FILME.filter((c) => c.grupo === "real");
      const tabela = (lista: CarroFilme[]) => ({
        colunas: [L(i, "No jogo", "In the game"), L(i, "Lembra", "Looks like"), L(i, "Acesso", "Access"), L(i, "Onde", "Where")],
        linhas: lista.flatMap((c) => c.pontos.map((p) => linha(p, i, [L(i, c.lembra.pt, c.lembra.en), (i === "en" ? campo(p, "Access") : campoPt(p, "Acesso")) ?? "—", lugar(p)]))),
      });
      const todos = CARROS_FILME.flatMap((c) => c.pontos);
      return [
        {
          ...tabela(filme),
          titulo: L(i, "Carros de filme e série", "Movie and TV cars"),
          texto: L(i, "Carros que lembram veículos famosos do cinema e da TV.", "Cars that look like famous movie and TV vehicles."),
        },
        {
          ...tabela(reais),
          titulo: L(i, "Supercarros da vida real", "Real-life supercars"),
          texto: L(i, "A versão do jogo de carros que existem de verdade.", "The game's version of cars that really exist."),
          rota: { titulo: L(i, "Rota por todos os carros desta página", "Route through every car on this page"), url: rota(L(i, "Carros de filme", "Movie cars"), todos, i) },
        },
      ];
    },
    faq: (i) => {
      const ch = CARROS_FILME.find((c) => c.id === "christine")!.pontos[0];
      const gb = CARROS_FILME.find((c) => c.id === "caca-fantasmas")!.pontos[0];
      return [
        [L(i, "Tem a Christine no GTA 6?", "Is Christine in GTA 6?"), L(i, `O ${nome(ch, i)} lembra a Christine. Fica em ${lugar(ch)}.`, `The ${nome(ch, i)} looks like Christine. It is in ${lugar(ch)}.`)],
        [L(i, "Tem carro dos Caça-Fantasmas no GTA 6?", "Is there a Ghostbusters car in GTA 6?"), L(i, `O ${nome(gb, i)}, uma perua pintada de caçador de fantasmas, fica em ${lugar(gb)}.`, `The ${nome(gb, i)}, a station wagon painted like a ghost hunter's, is in ${lugar(gb)}.`)],
        [L(i, "Esses carros são oficiais dos filmes?", "Are these the official movie cars?"), L(i, "Não. São carros do jogo que lembram os originais; a ligação com cada filme é a nossa leitura de fã.", "No. They are in-game cars that resemble the originals; the link to each movie is our fan reading.")],
      ];
    },
  },
  {
    slug: "lista-de-missoes-gta-6",
    slugEn: "gta-6-mission-list",
    titulo: { pt: "Lista de missões do GTA 6: todas as principais, em ordem, por capítulo", en: "GTA 6 mission list: every main mission in order, by chapter" },
    descricao: {
      pt: `As ${PRINCIPAIS.length} missões principais do GTA 6 na ordem, do Prólogo ao Capítulo V, com o nome original em inglês e quem você controla. Sem spoiler da história.`,
      en: `All ${PRINCIPAIS.length} main missions in GTA 6 in order, from the Prologue to Chapter V, with the playable character. No story spoilers.`,
    },
    intro: {
      pt: `São ${PRINCIPAIS.length} missões principais, divididas em um prólogo e ${CAPITULOS.length - 1} capítulos. A lista mostra só os nomes, para não estragar a história. Os resumos, as escolhas e o que dá para perder ficam na aba História do mapa, onde você marca o que já fez.`,
      en: `There are ${PRINCIPAIS.length} main missions, split into a prologue and ${CAPITULOS.length - 1} chapters. This list shows only the names, so the story stays unspoiled. Summaries, choices and missables are in the map's Story tab, where you can tick off what you have done.`,
    },
    secoes: (i) => [
      {
        titulo: L(i, "Acompanhe no mapa", "Follow along on the map"),
        texto: L(
          i,
          "Na aba História, cada missão tem resumo (com opção sem spoiler), o local no mapa e um aviso quando há algo perdível.",
          "In the Story tab, each mission has a summary (with a no-spoiler option), its spot on the map and a warning when something is missable.",
        ),
        rota: { titulo: L(i, "Abrir a aba História", "Open the Story tab"), url: ABA_HISTORIA(i) },
      },
      ...CAPITULOS.map((c) => {
        const lista = PRINCIPAIS.filter((m) => m.capitulo === c.numero);
        return {
          titulo: `${nomeCapitulo(c, i)} (${lista.length})`,
          colunas: i === "en" ? ["Mission", "#", "Character"] : ["Missão", "Nº", "Nome original", "Personagem"],
          linhas: lista.map((m, k) => ({
            nome: nomeMissao(m, i),
            url: null,
            celulas:
              i === "en"
                ? [`${k + 1}`, (m.protagonistas ?? []).join(", ") || "—"]
                : [`${k + 1}`, m.original ?? "—", (m.protagonistas ?? []).join(", ") || "—"],
          })),
        } satisfies Secao;
      }),
      {
        titulo: L(i, "Perdíveis por capítulo", "Missables by chapter"),
        links: [{ nome: L(i, "O que dá para perder em cada capítulo", "What you can miss in each chapter"), url: i === "en" ? "/en/tips/gta-6-missables" : "/dicas/perdiveis-gta-6" }],
      },
    ],
    faq: (i) => [
      [
        L(i, "Quantas missões tem o GTA 6?", "How many missions are in GTA 6?"),
        L(
          i,
          `${PRINCIPAIS.length} missões principais na contagem do GTABase, que inclui tarefas curtas. Outros sites contam menos (entre 74 e 108). Há ainda ${SECUNDARIAS.length} missões secundárias e de estranhos mapeadas.`,
          `${PRINCIPAIS.length} main missions by GTABase's count, which includes short tasks. Other sites count fewer (between 74 and 108). There are also ${SECUNDARIAS.length} side and stranger missions mapped.`,
        ),
      ],
      [L(i, "Quantos capítulos tem a história?", "How many chapters does the story have?"), L(i, `Um prólogo e ${CAPITULOS.length - 1} capítulos.`, `A prologue and ${CAPITULOS.length - 1} chapters.`)],
      [L(i, "Qual é a primeira missão?", "What is the first mission?"), `${nomeMissao(PRINCIPAIS[0], i)}.`],
    ],
  },
  {
    slug: "perdiveis-gta-6",
    slugEn: "gta-6-missables",
    titulo: { pt: "Perdíveis do GTA 6: o que fazer antes de cada capítulo acabar", en: "GTA 6 missables: what to do before each chapter ends" },
    descricao: {
      pt: "Itens, armas únicas, revistas e missões opcionais que somem no GTA 6, capítulo por capítulo, com a missão que fecha cada capítulo.",
      en: "Items, unique weapons, magazines and optional missions you can miss in GTA 6, chapter by chapter, with the mission that closes each chapter.",
    },
    intro: {
      pt: "Algumas coisas só dá para pegar ou fazer num momento da história. Abaixo, o que some em cada capítulo e a missão que marca o ponto sem volta. Cada item cita a fonte. Os guias ainda divergem em alguns pontos, e avisamos onde.",
      en: "Some things can only be picked up or done at a certain point in the story. Below is what disappears in each chapter and the mission that marks the point of no return. Each item cites its source, and we flag where guides disagree.",
    },
    secoes: (i) =>
      CAPITULOS.flatMap((c): Secao[] => {
        const daMissao = PRINCIPAIS.filter((m) => m.capitulo === c.numero).flatMap((m) =>
          (m.perdiveis ?? []).map((p) => ({ nome: nomeMissao(m, i), texto: p.texto, fonte: p.fonte })),
        );
        const doCapitulo = (c.perdiveis ?? []).map((p) => ({ nome: L(i, "Capítulo", "Chapter"), texto: p.texto, fonte: p.fonte }));
        const todos = [...daMissao, ...doCapitulo];
        if (!todos.length) return [];
        const fim = missaoPorId(c.pontoSemRetorno);
        return [
          {
            titulo: `${nomeCapitulo(c, i)} (${todos.length})`,
            texto: fim
              ? L(i, `Ponto sem volta: a missão ${nomeMissao(fim, i)} fecha o capítulo. Faça o que está abaixo antes dela.`, `Point of no return: ${nomeMissao(fim, i)} closes the chapter. Do everything below before it.`)
              : undefined,
            colunas: [L(i, "Onde", "Where"), L(i, "O que fazer", "What to do"), L(i, "Fonte", "Source")],
            linhas: todos.map((t) => ({ nome: t.nome, url: null, celulas: [textoPerdivel(t.texto, i), t.fonte.nome] })),
          } satisfies Secao,
        ];
      }).concat([
        {
          titulo: L(i, "Marque o que já fez", "Tick off what you have done"),
          texto: L(i, "Na aba História do mapa, os perdíveis aparecem junto de cada missão, e o progresso fica salvo.", "In the map's Story tab, missables show up next to each mission and your progress is saved."),
          rota: { titulo: L(i, "Abrir a aba História", "Open the Story tab"), url: ABA_HISTORIA(i) },
        },
      ]),
    faq: (i) => {
      const c4 = missaoPorId(CAPITULOS.find((c) => c.numero === 4)?.pontoSemRetorno);
      return [
        [L(i, "Dá para perder coisas no GTA 6?", "Can you miss things in GTA 6?"), L(i, "Sim. Algumas armas únicas, revistas, cartas e missões opcionais só existem num trecho da história.", "Yes. Some unique weapons, magazines, cards and optional missions only exist during part of the story.")],
        ...(c4
          ? [[
              L(i, "Qual o ponto sem volta do Capítulo IV?", "What is the point of no return in Chapter IV?"),
              L(i, `${nomeMissao(c4, i)}, segundo o GTABase e o El Plano. A FandomWire também cita a saída do apartamento do Boobie e o início de VCIA Takedown.`, `${nomeMissao(c4, i)}, according to GTABase and El Plano. FandomWire also mentions leaving Boobie's apartment and starting VCIA Takedown.`),
            ] as [string, string]]
          : []),
        [L(i, "Os colecionáveis do mapa somem?", "Do the map collectibles disappear?"), L(i, "Os colecionáveis espalhados pelo mapa (cartas, meteoritos, flamingos…) ficam disponíveis. Somem só os ligados a lugares da história, como as cartas do Starlet Motel.", "The collectibles spread around the map (cards, meteorites, flamingos…) stay available. Only the ones tied to story locations disappear, like the cards in the Starlet Motel.")],
      ];
    },
  },
  {
    slug: "melhores-armas-gta-6",
    slugEn: "best-weapons-gta-6",
    titulo: { pt: "Melhores armas do GTA 6: ranking de dano, precisão, alcance e manuseio", en: "Best weapons in GTA 6: damage, accuracy, range and handling rankings" },
    descricao: {
      pt: "Ranking das armas do GTA 6 por atributo, com a melhor de cada tipo e o preço na loja.",
      en: "GTA 6 weapons ranked by stat, with the best of each type and the store price.",
    },
    intro: {
      pt: "Os rankings usam os atributos do jogo, de 0 a 10. Não são opinião nossa: é só a ordem dos números.",
      en: "The rankings use the in-game stats, from 0 to 10. It is not our opinion, just the numbers in order.",
    },
    secoes: (i) => [
      ...ATRIB.map(([k, pt, en]) => ({
        titulo: L(i, `As 10 armas com mais ${pt}`, `Top 10 weapons by ${en}`),
        colunas: [L(i, "Arma", "Weapon"), L(i, "Tipo", "Type"), L(i, pt[0].toUpperCase() + pt.slice(1), en[0].toUpperCase() + en.slice(1)), L(i, "Preço", "Price")],
        linhas: [...ARMAS_ATRIB].sort((a, b) => b.atributos[k] - a.atributos[k]).slice(0, 10).map((a) => linhaArma(a, i, nota(a.atributos[k], i))),
      })),
      {
        titulo: L(i, "A mais completa de cada tipo", "The most well-rounded of each type"),
        texto: L(i, "Soma dos quatro atributos (máximo 40).", "Sum of the four stats (maximum 40)."),
        colunas: [L(i, "Arma", "Weapon"), L(i, "Tipo", "Type"), L(i, "Soma", "Total"), L(i, "Preço", "Price")],
        linhas: dadosArmas.tipos
          .map((t) => ARMAS_ATRIB.filter((a) => a.tipo === t.id).sort((a, b) => somaAtrib(b) - somaAtrib(a))[0])
          .filter((a): a is ArmaAtrib => Boolean(a))
          .map((a) => linhaArma(a, i, nota(somaAtrib(a), i))),
      },
      {
        titulo: L(i, "Compare e monte o seu arsenal", "Compare and build your loadout"),
        texto: L(
          i,
          `${ARMAS_ATRIB.length} armas têm atributos publicados. Fonte: GTABase (uso autorizado), conferido com o GTATracker nas armas que ele publica; * = só uma fonte tem o dado. Lista de armas: GTA Wiki (CC BY-SA).`,
          `${ARMAS_ATRIB.length} weapons have published stats. Source: GTABase (used with permission), checked against GTATracker where it publishes them; * = only one source has the data. Weapon list: GTA Wiki (CC BY-SA).`,
        ),
        rota: { titulo: L(i, "Abrir o Arsenal", "Open the Arsenal"), url: "/arsenal" },
      },
    ],
    faq: (i) => {
      const top = (k: Atrib) => [...ARMAS_ATRIB].sort((a, b) => b.atributos[k] - a.atributos[k])[0];
      const pistola = ARMAS_ATRIB.filter((a) => a.tipo === "pistolas").sort((a, b) => somaAtrib(b) - somaAtrib(a))[0];
      return [
        [L(i, "Qual a arma com mais dano no GTA 6?", "Which weapon has the most damage in GTA 6?"), `${top("dano").nome} (${tipoArma(top("dano").tipo, i)}): ${nota(top("dano").atributos.dano, i)}/10.`],
        [L(i, "Qual a arma mais precisa?", "What is the most accurate weapon?"), `${top("precisao").nome}: ${nota(top("precisao").atributos.precisao, i)}/10.`],
        ...(pistola ? [[L(i, "Qual a melhor pistola?", "What is the best pistol?"), L(i, `Pela soma dos atributos, a ${pistola.nome}.`, `By total stats, the ${pistola.nome}.`)] as [string, string]] : []),
      ];
    },
  },
];

export const dicaPorSlug = (s: string) => DICAS.find((d) => d.slug === s);
export const dicaPorSlugEn = (s: string) => DICAS.find((d) => d.slugEn === s);
export const urlDica = (d: Dica, i: Idioma) => (i === "en" ? `/en/tips/${d.slugEn}` : `/dicas/${d.slug}`);
