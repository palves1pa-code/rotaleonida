// Páginas que respondem perguntas (/dicas/[slug] e /en/tips/[slug]).
// Tudo calculado dos dados do mapa: nada de número inventado.
import "server-only";
import { GRUPO_POR_ID } from "./categorias";
import { PONTOS } from "./dados";
import { CATEGORIAS_GUIA } from "./guias";
import { emIngles, fichaDoItem, fichaEn, nomeCategoriaEn, temItem, urlItem, urlItemEn } from "./itens";
import type { Ponto } from "./tipos";

export type Idioma = "pt" | "en";
export type Linha = { nome: string; url: string | null; celulas: string[] };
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
const linha = (p: Ponto, i: Idioma, celulas: string[]): Linha => ({ nome: nome(p, i), url: url(p, i), celulas });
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
const carro = (id: string, grupo: CarroFilme["grupo"], pt: string, en: string, ...slugs: string[]): CarroFilme => ({
  id,
  grupo,
  lembra: { pt, en },
  pontos: slugs.map(porSlug).filter((p): p is Ponto => Boolean(p)),
});
/** Semelhança é leitura nossa; localização e acesso vêm dos dados do mapa */
const CARROS_FILME: CarroFilme[] = [
  carro("christine", "filme", "Christine (Christine, o Carro Assassino)", "Christine (Christine)", "albany-driveshaft-devanity-mount-leonida"),
  carro("caca-fantasmas", "filme", "Ecto-1 (Caça-Fantasmas)", "Ecto-1 (Ghostbusters)", "declasse-ghosts-exposed-parkland-capri"),
  carro("sobrenatural", "filme", "Impala do Dean (Sobrenatural)", "Dean's Impala (Supernatural)", "declasse-marthas-vamos-north-cape"),
  carro("cobra", "filme", "Shelby Cobra Daytona (Ford vs Ferrari)", "Shelby Cobra Daytona (Ford v Ferrari)",
    "untowable-64-mamba-gt-1-south-gellhorn-hills", "untowable-64-mamba-gt-2-ambrosia", "untowable-64-mamba-gt-3-north-cape", "untowable-64-mamba-gt-4-north-ambrosia"),
  carro("bugatti", "real", "Bugatti Divo", "Bugatti Divo", "truffade-andrew-nodes-thrax-starfish-island"),
  carro("senna", "real", "McLaren Senna", "McLaren Senna", "progen-royal-ruby-emerus-rialto-islands"),
  carro("diablo", "real", "Lamborghini Diablo", "Lamborghini Diablo", "pegassi-96-infernus-crosstown"),
  carro("urus", "real", "Lamborghini Urus", "Lamborghini Urus", "pegassi-charred-toros-la-perle"),
  carro("porsche", "real", "Porsche 911 clássico", "Classic Porsche 911", "pfister-class-act-comet-starfish-island"),
  carro("corvette", "real", "Corvette C8 de polícia", "Police Corvette C8", "invetero-enforcer-coquette-capri"),
].filter((c) => c.pontos.length);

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
      }));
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
];

export const dicaPorSlug = (s: string) => DICAS.find((d) => d.slug === s);
export const dicaPorSlugEn = (s: string) => DICAS.find((d) => d.slugEn === s);
export const urlDica = (d: Dica, i: Idioma) => (i === "en" ? `/en/tips/${d.slugEn}` : `/dicas/${d.slug}`);
