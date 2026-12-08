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
import dadosVeiculos from "@/data/veiculos.json";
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

// ---------- ranking de veículos por uso (atributos de 0 a 100, data/veiculos.json) ----------
type VStats = { velocidade: number; aceleracao: number; asfalto: number; terra: number; resistencia: number };
type Veic = { nome: string; classe: string; lugares?: number; registravel?: boolean | null; pontoId?: string; stats?: VStats };
const VEICS = (dadosVeiculos.veiculos as unknown as Veic[]).filter((v): v is Veic & { stats: VStats } => Boolean(v.stats));
const PONTO_POR_ID = new Map(PONTOS.map((p) => [p.id, p]));
const CLASSE_EN: Record<string, string> = {
  Muscle: "Muscle", Moto: "Motorcycle", SUV: "SUV", Picape: "Pickup", "Cupê": "Coupe", "Sedã": "Sedan", Esportivo: "Sports",
  Van: "Van", Superesportivo: "Super", "Utilitário": "Utility", "Off-road": "Off-road", "Emergência": "Emergency",
  Comercial: "Commercial", "Serviço": "Service", "Clássico esportivo": "Sports classic", Industrial: "Industrial", Militar: "Military",
};
const linhaVeic = (v: Veic & { stats: VStats }, i: Idioma, valor: number): Linha => {
  const p = v.pontoId ? PONTO_POR_ID.get(v.pontoId) : undefined;
  const ok = p && temItem(p);
  return {
    nome: v.nome,
    url: ok ? url(p, i) : null,
    celulas: [
      i === "en" ? (CLASSE_EN[v.classe] ?? v.classe) : v.classe,
      String(Math.round(valor)),
      v.registravel === true ? L(i, "Sim", "Yes") : v.registravel === false ? L(i, "Não", "No") : "—",
    ],
    foto: ok ? (fotosDoItem(p)[0] ?? null) : null,
  };
};
const USOS: { id: string; pt: string; en: string; textoPt: string; textoEn: string; filtro?: (v: Veic & { stats: VStats }) => boolean; nota: (s: VStats) => number }[] = [
  { id: "velocidade", pt: "Os 10 mais rápidos", en: "Top 10 fastest", textoPt: "Velocidade máxima.", textoEn: "Top speed.", nota: (s) => s.velocidade },
  { id: "fuga", pt: "Para fugir da polícia", en: "For police getaways", textoPt: "Média de velocidade, aceleração e asfalto.", textoEn: "Average of speed, acceleration and road handling.", nota: (s) => (s.velocidade + s.aceleracao + s.asfalto) / 3 },
  { id: "assalto", pt: "Para assaltos (aguenta batida e leva a turma)", en: "For heists (takes hits, carries the crew)", textoPt: "Média de resistência, velocidade e aceleração, só com 4 lugares ou mais.", textoEn: "Average of durability, speed and acceleration, 4+ seats only.", filtro: (v) => (v.lugares ?? 0) >= 4, nota: (s) => (s.resistencia + s.velocidade + s.aceleracao) / 3 },
  { id: "motos", pt: "As motos mais rápidas", en: "Fastest motorcycles", textoPt: "Velocidade máxima, só motos.", textoEn: "Top speed, motorcycles only.", filtro: (v) => v.classe === "Moto", nota: (s) => s.velocidade },
  { id: "terra", pt: "Os melhores na terra", en: "Best off-road", textoPt: "Desempenho fora do asfalto.", textoEn: "Off-road performance.", nota: (s) => s.terra },
];
const rankingVeic = (u: (typeof USOS)[number]) => VEICS.filter((v) => !u.filtro || u.filtro(v)).sort((a, b) => u.nota(b.stats) - u.nota(a.stats)).slice(0, 10);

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
// ---------- guias de texto (fontes externas, escritos com nossas palavras) ----------
const FONTE = {
  ggVeic: { nome: "games.gg: vagas e registro", url: "https://games.gg/grand-theft-auto-vi/guides/gta-6-how-to-own-more-vehicles-and-increase-slots/" },
  kgRegistro: { nome: "KeenGamer: registrar carros", url: "https://www.keengamer.com/articles/guides/gta-vi-how-to-register-personal-cars-and-vehicles/" },
  kgRandy: { nome: "KeenGamer: lista do Randy", url: "https://www.keengamer.com/articles/guides/gta-6-all-randys-wish-list-car-locations-and-rewards/" },
  kgBuckMe: { nome: "KeenGamer: BuckMe e limites", url: "https://www.keengamer.com/articles/guides/gta-6-buckme-guide-all-tiers-and-how-to-raise-your-limit/" },
  kgFences: { nome: "KeenGamer: receptadores", url: "https://www.keengamer.com/articles/guides/how-to-fence-stolen-goods-in-gta-6-all-fence-locations-and-marked-bills/" },
  kgTrofeus: { nome: "KeenGamer: guia de troféus", url: "https://www.keengamer.com/articles/guides/gta-6-trophy-guide-platinum-roadmap-all-55-trophies/" },
  vice: { nome: "VICE: limite do banco", url: "https://vice.com/en/article/gta-6-how-to-increase-bank-limit" },
  playerOneDinheiro: { nome: "Player.One: dinheiro no fim do Capítulo 1", url: "https://www.player.one/gta-6-money-warning-your-cash-bank-balance-can-disappear-after-chapter-1-family-savings-survives-164634" },
  droid: { nome: "The Droid Guy: receptadores", url: "https://thedroidguy.com/gta-6-fence-locations-1296249" },
  rockstarBuckMe: { nome: "Rockstar Support: limite da BuckMe", url: "https://support.rockstargames.com/articles/5hSbxodEFeNbU1wARy1p4X/cannot-put-any-more-money-in-my-buckme-account-in-grand-theft-auto-vi" },
  rockstarUpdates: { nome: "Rockstar Support: atualizações do lançamento", url: "https://support.rockstargames.com/en-US/articles/sN5pEdFYZdlvijKXd6xpJ/grand-theft-auto-vi-launch-updates-ps5-xbox-series-x-or-s" },
  opgg: { nome: "OP.GG: notas de atualização", url: "https://op.gg/gta6/patch-notes" },
  gameinformer: { nome: "Game Informer: patch de 23/11", url: "https://gameinformer.com/2026/11/24/grand-theft-auto-vi-update-addresses-bugs-affecting-autosaving-weather-story-progression" },
  shack: { nome: "Shacknews: patch de 30/11", url: "https://www.shacknews.com/article/151506" },
  pushsquare: { nome: "Push Square: patch 1.003.001", url: "https://www.pushsquare.com/news/2026/12/gta-6-ps5-patch-1-003-001-out-now-get-all-the-details-here" },
  notebookcheck: { nome: "Notebookcheck: glitch da bolsa", url: "https://notebookcheck.net/New-GTA-6-update-leaves-infinite-money-glitch-untouched.1457986.0.html" },
  dotesports: { nome: "Dot Esports: glitch da cocaína", url: "https://dotesports.com/gta/guides/gta-6-money-glitch-cocaine-duplication" },
  powerpyxMed: { nome: "PowerPyx: meditações", url: "https://powerpyx.com/gta-6-all-meditation-spot-locations" },
  powerpyxRoad: { nome: "PowerPyx: roteiro da platina", url: "https://powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap" },
  ggPos: { nome: "games.gg: depois de zerar", url: "https://games.gg/grand-theft-auto-vi/guides/can-you-continue-playing-gta-6-after-completing-the-main-story/" },
};
type Fonte = { nome: string; url: string };
const fontes = (i: Idioma, ...f: Fonte[]): Secao => ({
  titulo: L(i, "Fontes", "Sources"),
  texto: L(
    i,
    "Resumimos com nossas palavras o que estes guias publicaram. Onde eles discordam, avisamos no texto. O jogo recebe atualizações, então confira a data.",
    "We summarized in our own words what these guides published. Where they disagree, we say so. The game gets updates, so check the date.",
  ),
  links: f.map((x) => ({ nome: x.nome, url: x.url })),
});
/** Tabela de duas colunas sem link: [rótulo, texto] */
const tabela = (titulo: string, colunas: [string, string], linhas: [string, string][], texto?: string): Secao => ({
  titulo,
  texto,
  colunas,
  linhas: linhas.map(([nome, c]) => ({ nome, url: null, celulas: [c] })),
});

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
        {
          ...fontes(i, FONTE.powerpyxRoad, FONTE.powerpyxMed, FONTE.kgTrofeus, FONTE.ggPos),
          titulo: L(i, "Fontes das respostas sobre platina", "Sources for the platinum answers"),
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
        [L(i, "Quantos troféus são perdíveis?", "How many trophies are missable?"), L(i, "Zero para a PowerPyx e a Boostroom. A KeenGamer cita um possível: Positive Mental Attitude (meditações), por causa da meditação do Capítulo I. Na dúvida, faça-a.", "Zero according to PowerPyx and Boostroom. KeenGamer lists one possible: Positive Mental Attitude (meditations), because of the Chapter I meditation. To be safe, do it.")],
        [L(i, "Como liberar as meditações?", "How do you unlock meditations?"), L(i, "No Capítulo I, depois de Down to Earth, fale com a Lucia na cozinha de manhã e siga-a até a varanda. Se perder, a missão Learn to Meditate Together aparece no Capítulo II e libera os pontos roxos. São 18 meditações em 10 pontos; o último, no Mount Kalaga, só aparece depois dos outros.", "In Chapter I, after Down to Earth, talk to Lucia in the kitchen in the morning and follow her to the porch. If you miss it, Learn to Meditate Together shows up in Chapter II and unlocks the purple spots. There are 18 meditations across 10 spots; the last, on Mount Kalaga, appears after the rest.")],
        [L(i, "Dá para platinar depois de zerar?", "Can you platinum after the story?"), L(i, "Sim. Depois do final o jogo volta para antes da sequência final e você segue livre; o checklist dos 100% abre depois da história. Não existe repetir missão: para refazer uma, só com um save manual antigo.", "Yes. After the ending the game returns to just before the finale and you keep free roam; the 100% checklist opens after the story. There is no mission replay: to redo one you need an older manual save.")],
        [L(i, "Precisa de um save só para a platina?", "Do you need a single save for the platinum?"), L(i, "Os 55 troféus saem numa única jogada. São 15 saves manuais mais o automático; salve no começo e no fim de cada capítulo. Cheats desligam troféus enquanto estão ativos. Nenhuma fonte diz se coleções somam entre saves diferentes.", "All 55 trophies can be earned in one playthrough. There are 15 manual saves plus autosave; save at the start and end of each chapter. Cheats disable trophies while active. No source says whether collections add up across saves.")],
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
  {
    slug: "melhores-veiculos-gta-6",
    slugEn: "best-vehicles-gta-6",
    titulo: { pt: "Melhores carros e motos do GTA 6: mais rápidos, para fuga, assalto e terra", en: "Best cars and bikes in GTA 6: fastest, for getaways, heists and off-road" },
    descricao: {
      pt: "Rankings dos veículos do GTA 6 por uso: mais rápidos, fuga da polícia, assaltos, motos e terra, com classe e se dá para registrar.",
      en: "GTA 6 vehicles ranked by use: fastest, police getaways, heists, motorcycles and off-road, with class and whether you can register them.",
    },
    intro: {
      pt: "Rankings calculados dos atributos de cada veículo (0 a 100). A conta de cada lista está escrita embaixo do título.",
      en: "Rankings calculated from each vehicle's stats (0 to 100). The formula for each list is written under its title.",
    },
    secoes: (i) => [
      ...USOS.map((u) => ({
        titulo: L(i, u.pt, u.en),
        texto: L(i, u.textoPt, u.textoEn),
        colunas: [L(i, "Veículo", "Vehicle"), L(i, "Classe", "Class"), L(i, "Nota", "Score"), L(i, "Registrável", "Registrable")],
        linhas: rankingVeic(u).map((v) => linhaVeic(v, i, u.nota(v.stats))),
      })),
      {
        titulo: L(i, "Compare na Oficina", "Compare in the Garage"),
        texto: L(
          i,
          `${VEICS.length} veículos têm atributos publicados. Fontes: GTATracker e GTABase (uso autorizado). Números das fontes, não medidos por nós.`,
          `${VEICS.length} vehicles have published stats. Sources: GTATracker and GTABase (used with permission). Numbers from the sources, not measured by us.`,
        ),
        rota: { titulo: L(i, "Abrir a Oficina", "Open the Garage"), url: "/oficina" },
      },
    ],
    faq: (i) => {
      const [rapido] = rankingVeic(USOS[0]);
      const [moto] = rankingVeic(USOS[3]);
      const [fuga] = rankingVeic(USOS[1]);
      return [
        [L(i, "Qual o carro mais rápido do GTA 6?", "What is the fastest car in GTA 6?"), L(i, `Pelos atributos, o ${rapido.nome} (velocidade ${rapido.stats.velocidade}/100).`, `By stats, the ${rapido.nome} (speed ${rapido.stats.velocidade}/100).`)],
        [L(i, "Qual a moto mais rápida?", "What is the fastest motorcycle?"), `${moto.nome} (${moto.stats.velocidade}/100).`],
        [L(i, "Qual o melhor carro para fugir da polícia?", "What is the best getaway car?"), L(i, `Pela média de velocidade, aceleração e asfalto, o ${fuga.nome}.`, `By average speed, acceleration and road handling, the ${fuga.nome}.`)],
      ];
    },
  },
  {
    slug: "registrar-carro-gta-6",
    slugEn: "register-car-gta-6",
    titulo: { pt: "Como registrar carro no GTA 6: Moses, Pay 'n' Spray, Randy e vagas", en: "How to register a car in GTA 6: Moses, Pay 'n' Spray, Randy and garage spots" },
    descricao: {
      pt: "Quando libera o registro de carros no GTA 6, onde registrar cada tipo de rastreador, quanto custa, quantas vagas existem e como chamar o carro pelo celular.",
      en: "When car registration unlocks in GTA 6, where to register each tracker type, what it costs, how many spots there are and how to call your car by phone.",
    },
    intro: {
      pt: "Carro que não está registrado pode sumir. Aqui está o caminho para deixar os seus seguros: quem registra, quando cada opção libera, quanto custa e o que acontece com os carros do Randy.",
      en: "An unregistered car can disappear. Here is how to keep yours safe: who registers it, when each option unlocks, what it costs and what happens to Randy's cars.",
    },
    secoes: (i) => [
      tabela(
        L(i, "Onde registrar, por tipo de rastreador", "Where to register, by tracker type"),
        [L(i, "Rastreador", "Tracker"), L(i, "Onde e quando", "Where and when")],
        [
          [L(i, "Sem rastreador", "No tracker"), L(i, "Oficina do Moses, em Port Gellhorn. Libera no Capítulo II, na missão do Moses. Ele repinta e registra.", "Moses' shop in Port Gellhorn. Unlocks in Chapter II with Moses' mission. He resprays and registers it.")],
          [L(i, "Rastreador comum", "Standard tracker"), L(i, "Pay 'n' Spray, sem repintura: escolha Register e pague. Os guias divergem sobre quando libera: no começo do Capítulo III ou ao conhecer o Randy.", "Pay 'n' Spray, no respray: pick Register and pay. Guides differ on when it unlocks: early Chapter III or when you meet Randy.")],
          [L(i, "Rastreador avançado (vermelho)", "Advanced tracker (red)"), L(i, "Também no Pay 'n' Spray, mas só depois de avançar na linha de missões do Randy (Capítulo III).", "Also at Pay 'n' Spray, but only after progressing Randy's mission line (Chapter III).")],
        ],
        L(i, "O app WAiNK mostra o tipo de rastreador e o preço do registro quando você escaneia o carro.", "The WAiNK app shows the tracker type and the registration price when you scan the car."),
      ),
      tabela(
        L(i, "Custo e regras", "Cost and rules"),
        [L(i, "Ponto", "Topic"), L(i, "O que os guias dizem", "What guides say")],
        [
          [L(i, "Preço", "Price"), L(i, "O primeiro registro é grátis. Os seguintes cobram uma taxa que acompanha o valor do carro; carros caros passam de $20.000.", "The first registration is free. After that the fee follows the car's value; expensive cars go over $20,000.")],
          [L(i, "Vaga livre", "Free spot"), L(i, "Só registra com vaga sobrando. Com tudo cheio, venda um carro registrado ou compre mais garagem.", "You can only register with a free spot. If full, sell a registered car or buy more garage space.")],
          [L(i, "Carro não registrado", "Unregistered car"), L(i, "Dá para deixar numa vaga, mas só fica protegido enquanto estiver parado lá. Se for destruído ou largado na rua, some e o Scooter Bros não devolve.", "You can park it in a spot, but it is only safe while it stays there. If it is destroyed or left on the street, it is gone and Scooter Bros will not bring it back.")],
          [L(i, "Moses recusou", "Moses refused"), L(i, "Uma fonte diz que ele recusa carros roubados perto demais da oficina. Roube mais longe.", "One source says he refuses cars stolen too close to his shop. Steal further away.")],
          [L(i, "Modificar antes", "Modding first"), L(i, "Carro com rastreador não pode ser modificado antes do registro (fonte única).", "A tracked car cannot be modded before it is registered (single source).")],
        ],
      ),
      tabela(
        L(i, "Quantas vagas existem", "How many spots there are"),
        [L(i, "Origem", "Source"), L(i, "Vagas", "Spots")],
        [
          [L(i, "Garagens da história", "Story garages"), L(i, "8 vagas: Port Gellhorn Station (1), Thompson Court (2), NE 15th Street (2) e Pegassi Residences (3).", "8 spots: Port Gellhorn Station (1), Thompson Court (2), NE 15th Street (2) and Pegassi Residences (3).")],
          [L(i, "Garagens à venda", "Garages for sale"), L(i, "8 garagens de 1 vaga no app Vice City Real Estate, que aparece no Capítulo II.", "8 one-spot garages in the Vice City Real Estate app, which shows up in Chapter II.")],
          [L(i, "Total", "Total"), L(i, "A games.gg conta 18 veículos: 16 vagas mais o carro pessoal do Jason e o da Lucia. Outros guias falam em cerca de 20. Carros e motos dividem as vagas.", "games.gg counts 18 vehicles: 16 spots plus Jason's and Lucia's personal cars. Other guides say about 20. Cars and bikes share the spots.")],
          [L(i, "Garagens de recompensa", "Reward garages"), L(i, "Del Rio Boulevard (La Perle), pelo código do notebook do Capítulo III, e Domestic Timbers, depois de Delivery Day do Randy.", "Del Rio Boulevard (La Perle), from the Chapter III laptop code, and Domestic Timbers, after Randy's Delivery Day.")],
        ],
        L(i, "A conta BuckMe Gold (Capítulo III) dá 20% de desconto em garagens, segundo a KeenGamer.", "The BuckMe Gold account (Chapter III) gives 20% off garages, according to KeenGamer."),
      ),
      tabela(
        L(i, "Randy: a lista de carros", "Randy: the wish list"),
        [L(i, "Ponto", "Topic"), L(i, "O que os guias dizem", "What guides say")],
        [
          [L(i, "Quando libera", "When it unlocks"), L(i, "Capítulo III, depois de Clonin' Keys, Makin' G's. O Randy fica em Balsero e compra carros de luxo com rastreador.", "Chapter III, after Clonin' Keys, Makin' G's. Randy is in Balsero and buys tracked luxury cars.")],
          [L(i, "Quantos carros", "How many cars"), L(i, "16 na lista inicial mais 6 pedidos extras, segundo a KeenGamer. Outros guias contam 15, 18 ou 22, dependendo de incluírem os extras.", "16 on the first list plus 6 extra requests, per KeenGamer. Other guides count 15, 18 or 22, depending on the extras.")],
          [L(i, "Pagamento", "Payout"), L(i, "Depende do estado do carro, com bônus de até $10.000 em excelente estado. Carro destruído não é aceito.", "Depends on the car's condition, with up to a $10,000 bonus in excellent shape. Destroyed cars are refused.")],
          [L(i, "Final", "Finale"), L(i, "Delivery Day paga $25.000, dá o troféu Supply & Demand, o Pegassi Tempesta customizado do Raul (já registrado) e a garagem Domestic Timbers.", "Delivery Day pays $25,000 and gives the Supply & Demand trophy, Raul's custom Pegassi Tempesta (already registered) and the Domestic Timbers garage.")],
          [L(i, "Pegar de volta", "Getting it back"), L(i, "Nenhum guia diz que dá. O carro entregue fica com o Randy. Se quiser ficar com um, registre no Pay 'n' Spray em vez de entregar.", "No guide says you can. A delivered car stays with Randy. To keep one, register it at Pay 'n' Spray instead of delivering it.")],
          [L(i, "Key Cloner", "Key Cloner"), L(i, "Vem da linha do Randy e é o que permite roubar carros sem chave (keyless).", "It comes from Randy's line and lets you steal keyless cars.")],
        ],
      ),
      tabela(
        L(i, "Chamar o carro pelo celular", "Calling your car by phone"),
        [L(i, "Quem", "Who"), L(i, "Como funciona", "How it works")],
        [
          ["Joey", L(i, "No Capítulo I, antes do app, ele busca o carro de graça.", "In Chapter I, before the app, he brings the car for free.")],
          ["Scooter Bros", L(i, "Aparece depois da missão do Moses e entrega um carro registrado por cerca de $100. Tirar do pátio ou repor um destruído custa mais.", "Shows up after Moses' mission and delivers a registered car for about $100. Impound or destroyed cars cost more.")],
          ["Scooter Bros Premium", L(i, "$12.500 uma vez, com 5 entregas grátis por dia.", "$12,500 once, with 5 free deliveries a day.")],
        ],
      ),
      {
        titulo: L(i, "No mapa", "On the map"),
        links: [
          { nome: L(i, "Garagens à venda, com preço", "Garages for sale, with prices"), url: L(i, "/dicas/garagens-a-venda-gta-6", "/en/tips/garages-for-sale-gta-6") },
          { nome: L(i, "Carros raros e os do Randy", "Rare cars and Randy's"), url: L(i, "/dicas/carros-raros-gta-6", "/en/tips/rare-cars-gta-6") },
          { nome: L(i, "Códigos de cofres e garagens", "Safe and garage codes"), url: "/codigos" },
        ],
      },
      fontes(i, FONTE.ggVeic, FONTE.kgRegistro, FONTE.kgRandy, FONTE.kgBuckMe),
    ],
    faq: (i) => [
      [L(i, "Quando dá para registrar carro no GTA 6?", "When can you register cars in GTA 6?"), L(i, "No Capítulo II, depois da missão do Moses em Port Gellhorn. Carros com rastreador só depois, no Pay 'n' Spray.", "In Chapter II, after Moses' mission in Port Gellhorn. Tracked cars come later, at Pay 'n' Spray.")],
      [L(i, "Quanto custa registrar um carro?", "How much does registering a car cost?"), L(i, "O primeiro é grátis. Os outros pagam uma taxa ligada ao valor do carro, que o app WAiNK mostra.", "The first is free. The rest pay a fee tied to the car's value, shown in the WAiNK app.")],
      [L(i, "Quantos carros dá para ter?", "How many cars can you own?"), L(i, "Cerca de 18: 16 vagas de garagem mais um carro pessoal para cada protagonista. Alguns guias falam em 20.", "About 18: 16 garage spots plus one personal car per protagonist. Some guides say 20.")],
      [L(i, "Dá para recuperar o carro entregue ao Randy?", "Can you get back a car delivered to Randy?"), L(i, "Nenhum guia diz que dá. Para ficar com ele, registre no Pay 'n' Spray em vez de entregar.", "No guide says you can. To keep it, register it at Pay 'n' Spray instead.")],
    ],
  },
  {
    slug: "banco-limite-buckme-gta-6",
    slugEn: "bank-limit-buckme-gta-6",
    titulo: { pt: "Banco no GTA 6: limite da BuckMe, dinheiro pendente e poupança da família", en: "GTA 6 bank: BuckMe limit, pending money and Family Savings" },
    descricao: {
      pt: "Por que o dinheiro fica pendente no GTA 6, como subir o limite da conta BuckMe em cada capítulo, o que é a Family Savings e quando o dinheiro dos receptadores cai.",
      en: "Why money gets stuck as pending in GTA 6, how to raise the BuckMe limit in each chapter, what Family Savings is and when fence payments arrive.",
    },
    intro: {
      pt: "O dinheiro que \"não cai\" é a dúvida mais comum. Quase sempre é o limite da conta: o pagamento fica pendente e só entra quando sobra espaço. Abaixo, os limites por capítulo e o que fazer.",
      en: "Money that \"never arrives\" is the most common question. It is almost always the account limit: the payment goes pending and only lands when there is room. Below are the limits per chapter and what to do.",
    },
    secoes: (i) => [
      tabela(
        L(i, "Limite da conta corrente por capítulo", "Checking limit per chapter"),
        [L(i, "Nível", "Tier"), L(i, "Limite e quando sobe", "Limit and when it rises")],
        [
          ["Standard", L(i, "$15.000 · Capítulo I, missão Buck Me", "$15,000 · Chapter I, Buck Me mission")],
          ["Silver", L(i, "$100.000 · Capítulo II, Coffee Break", "$100,000 · Chapter II, Coffee Break")],
          ["Gold", L(i, "$500.000 · Capítulo III, Credit Check", "$500,000 · Chapter III, Credit Check")],
          ["Black", L(i, "$2.000.000 · começo do Capítulo IV, automático. É o teto.", "$2,000,000 · start of Chapter IV, automatic. That is the cap.")],
        ],
        L(
          i,
          "Segundo a Rockstar e a KeenGamer, só a história principal sobe o limite. Missões secundárias, roubos e operações ilegais não sobem. Um guia (VICE) liga os limites também às metas da poupança; os outros não confirmam.",
          "According to Rockstar and KeenGamer, only the main story raises the limit. Side missions, robberies and illegal operations do not. One guide (VICE) also ties limits to savings goals; the others do not confirm it.",
        ),
      ),
      tabela(
        L(i, "Dinheiro pendente: o que fazer", "Pending money: what to do"),
        [L(i, "Situação", "Situation"), L(i, "Resposta", "Answer")],
        [
          [L(i, "Por que ficou pendente", "Why it is pending"), L(i, "O pagamento passaria do limite da conta. Ele não se perde.", "The payment would go over the account limit. It is not lost.")],
          [L(i, "Como fazer cair já", "How to get it now"), L(i, "Gaste da conta corrente até caber o valor inteiro. Ex.: com $1,95 mi na conta e $100 mil pendentes, gaste pelo menos $50 mil (VICE).", "Spend from checking until the full amount fits. E.g. with $1.95M in the account and $100K pending, spend at least $50K (VICE).")],
          [L(i, "Ou espere", "Or wait"), L(i, "No próximo aumento de limite pela história, o pendente é processado (Rockstar).", "At the next story limit upgrade, pending payments are processed (Rockstar).")],
          [L(i, "Juros que não caíam", "Interest not arriving"), L(i, "Era bug. Foi corrigido na atualização de 30/11/2026.", "That was a bug, fixed in the 30/11/2026 update.")],
        ],
      ),
      tabela(
        L(i, "Family Savings (poupança da família)", "Family Savings"),
        [L(i, "Ponto", "Topic"), L(i, "O que os guias dizem", "What guides say")],
        [
          [L(i, "O que é", "What it is"), L(i, "Conta conjunta do Jason e da Lucia dentro da BuckMe. O que entra não pode ser sacado nem gasto, mas também nunca se perde.", "Jason and Lucia's joint account inside BuckMe. Money there cannot be withdrawn or spent, but is never lost.")],
          [L(i, "Como depositar", "How to deposit"), L(i, "Pelo app (opção Buck Yourself), não pelo caixa eletrônico.", "Through the app (Buck Yourself), not the ATM.")],
          [L(i, "Primeira meta", "First goal"), L(i, "$5.000, já no Capítulo I. Uma fonte diz que paga $2.000 de juros ao bater a meta.", "$5,000, already in Chapter I. One source says it pays $2,000 interest when reached.")],
          [L(i, "Para que serve", "What it is for"), L(i, "Conta para o final da história, junto com outras escolhas (games.gg).", "It counts toward the story ending, along with other choices (games.gg).")],
        ],
      ),
      {
        titulo: L(i, "Atenção no fim do Capítulo I", "Watch out at the end of Chapter I"),
        texto: L(
          i,
          "A última missão do Capítulo I leva o dinheiro do bolso, o saldo da conta corrente, o esconderijo da casa, a casa e o carro. Só a Family Savings passa para o Capítulo II. Antes de Tourist Trap, gaste o que puder ou mande para a poupança, e faça um save manual.",
          "The last Chapter I mission takes your pocket cash, checking balance, home stash, the house and the car. Only Family Savings carries into Chapter II. Before Tourist Trap, spend what you can or move it to savings, and make a manual save.",
        ),
      },
      tabela(
        L(i, "Dinheiro no bolso", "Pocket cash"),
        [L(i, "Ponto", "Topic"), L(i, "Regra", "Rule")],
        [
          [L(i, "Limite", "Limit"), L(i, "$20.000 por personagem.", "$20,000 per character.")],
          [L(i, "Morrer ou ser preso", "Dying or arrest"), L(i, "Perde o dinheiro do bolso e paga uma taxa. Banco e esconderijo ficam seguros.", "You lose pocket cash and pay a fee. Bank and home stash stay safe.")],
          [L(i, "Depositar", "Depositing"), L(i, "Só no caixa eletrônico. Lojas aceitam dinheiro vivo em compras de até $1.000.", "ATM only. Stores take cash for purchases up to $1,000.")],
        ],
      ),
      tabela(
        L(i, "Receptadores: quando o dinheiro cai", "Fences: when the money arrives"),
        [L(i, "Receptador", "Fence"), L(i, "Onde, quando libera e como paga", "Where, when it unlocks and how it pays")],
        [
          ["Brian", L(i, "Key Lento, Capítulo I (Lab Fees). Caixa de coleta, paga depois.", "Key Lento, Chapter I (Lab Fees). Drop box, pays later.")],
          ["Donnie", L(i, "Key Lento, Capítulo I (Clean Up After Donnie). Caixa de coleta, paga depois.", "Key Lento, Chapter I (Clean Up After Donnie). Drop box, pays later.")],
          ["Dunk", L(i, "Port Gellhorn, Capítulo II (Slam Dunk). Caixa de coleta, paga depois.", "Port Gellhorn, Chapter II (Slam Dunk). Drop box, pays later.")],
          ["Tyrone", L(i, "La Perle, Capítulo III (Here, Kitty Kitty). Paga na hora. Melhor para drogas.", "La Perle, Chapter III (Here, Kitty Kitty). Pays on the spot. Best for narcotics.")],
          ["Yasmani", L(i, "Little Cuba, Capítulo III (Boobie Time). Paga na hora. Melhor para joias e notas marcadas.", "Little Cuba, Chapter III (Boobie Time). Pays on the spot. Best for jewelry and marked bills.")],
        ],
        L(
          i,
          "A bolsa de saque não vale nada até ser vendida e não dá para depositar direto. Nenhum guia publicou o prazo exato das caixas de coleta. Notas marcadas só são aceitas depois do Dye Pack Jammer (Credit Check, Capítulo III).",
          "The stash bag is worth nothing until sold, and cannot be deposited directly. No guide has published the exact drop box delay. Marked bills are only accepted after the Dye Pack Jammer (Credit Check, Chapter III).",
        ),
      ),
      fontes(i, FONTE.rockstarBuckMe, FONTE.kgBuckMe, FONTE.vice, FONTE.playerOneDinheiro, FONTE.kgFences, FONTE.droid),
    ],
    faq: (i) => [
      [L(i, "Por que meu dinheiro está pendente no GTA 6?", "Why is my money pending in GTA 6?"), L(i, "A conta BuckMe chegou ao limite. O valor não se perde: cai quando você gasta o suficiente para caber o pagamento inteiro ou quando a história sobe o limite.", "Your BuckMe account hit its limit. The money is not lost: it lands when you spend enough for the whole payment to fit, or when the story raises the limit.")],
      [L(i, "Como aumentar o limite do banco?", "How do I raise the bank limit?"), L(i, "Avançando a história: $15 mil, $100 mil, $500 mil e $2 milhões, nos Capítulos I a IV.", "By progressing the story: $15K, $100K, $500K and $2M, in Chapters I to IV.")],
      [L(i, "Qual o limite máximo da conta?", "What is the maximum account limit?"), L(i, "$2.000.000, a partir do Capítulo IV.", "$2,000,000, from Chapter IV.")],
      [L(i, "Perco o dinheiro ao mudar de capítulo?", "Do I lose money when the chapter changes?"), L(i, "No fim do Capítulo I, sim: só a Family Savings passa adiante. Nos outros capítulos nenhum guia relata perda.", "At the end of Chapter I, yes: only Family Savings carries over. No guide reports losses in other chapters.")],
    ],
  },
  {
    slug: "atualizacoes-e-glitches-gta-6",
    slugEn: "gta-6-updates-and-glitches",
    titulo: { pt: "Atualizações do GTA 6: o que cada patch corrigiu e status dos glitches", en: "GTA 6 updates: what each patch fixed and glitch status" },
    descricao: {
      pt: "Lista das atualizações do GTA 6 desde o lançamento, o que cada uma corrigiu e se o glitch de dinheiro da bolsa e o das vans ainda funcionam.",
      en: "Every GTA 6 update since launch, what each one fixed, and whether the stash bag and van money glitches still work.",
    },
    intro: {
      pt: "O GTA 6 saiu em 19/11/2026 e já recebeu três atualizações. Aqui está o que cada uma mudou e o que se sabe dos glitches mais comentados. Atualizado em 08/12/2026.",
      en: "GTA 6 launched on 19/11/2026 and has had three updates so far. Here is what each changed and what is known about the most talked-about glitches. Updated 08/12/2026.",
    },
    secoes: (i) => [
      tabela(
        L(i, "Atualizações", "Updates"),
        [L(i, "Versão e data", "Version and date"), L(i, "Principais correções", "Main fixes")],
        [
          [
            L(i, "1.002.002 · 23/11/2026", "1.002.002 · 23/11/2026"),
            L(i, "Travamentos; clima que não mudava; autosave; ligações de missão que não chegavam; nível de procurado que não sumia; barra da academia; parceiro que não entregava a bolsa para vender.", "Crashes; weather stuck; autosave; mission calls not arriving; wanted level not clearing; gym deadlift; partner not handing over bags to fence."),
          ],
          [
            L(i, "1.003.000 · 30/11/2026", "1.003.000 · 30/11/2026"),
            L(i, "Mais de 100 correções: missões que travavam ou não apareciam em todos os capítulos; hora parada no Capítulo II; clima preso ou mudando rápido demais; juros da BuckMe; Pay 'n' Spray indisponível; roupas compradas sumindo; saltos que não contavam; ficar preso em lojas, garagens e elevadores.", "Over 100 fixes: missions stuck or missing in every chapter; time frozen in Chapter II; weather stuck or changing too fast; BuckMe interest; Pay 'n' Spray unavailable; bought clothes vanishing; stunt jumps not counting; getting stuck in shops, garages and lifts."),
          ],
          [
            L(i, "1.003.001 · 08/12/2026", "1.003.001 · 08/12/2026"),
            L(i, "Liberada aos poucos. Corrige Fully Catered duplicada, Power Play, bolsas de explosivo sumindo em The Cartel Heist, autosave, modelos invisíveis, ficar preso na oficina do Joey e textos em vários idiomas.", "Rolling out in stages. Fixes duplicated Fully Catered, Power Play, explosive bags vanishing in The Cartel Heist, autosave, invisible models, getting stuck in Joey's shop and text in several languages."),
          ],
        ],
      ),
      tabela(
        L(i, "Status dos glitches", "Glitch status"),
        [L(i, "Glitch", "Glitch"), L(i, "Situação em 08/12/2026", "Status on 08/12/2026")],
        [
          [
            L(i, "Duplicar a bolsa de saque", "Stash bag duplication"),
            L(i, "Seguiu funcionando depois dos patches de 23/11 e 30/11, segundo vários sites. Nenhuma nota de patch o cita, nem a de 08/12. Ainda não há teste publicado depois de 08/12.", "Kept working after the 23/11 and 30/11 patches, per several sites. No patch note mentions it, including 08/12. No published test after 08/12 yet."),
          ],
          [
            L(i, "Vans de ursinho (cocaína)", "Teddy bear vans (cocaine)"),
            L(i, "A carga volta a aparecer quando você se afasta e retorna. Nenhuma nota de patch cita correção. Os guias divergem sobre o local exato.", "The cargo respawns when you leave and come back. No patch note mentions a fix. Guides disagree on the exact spot."),
          ],
          [
            L(i, "Sem chuva", "No rain"),
            L(i, "Os patches de 23/11 e 30/11 mexeram no clima. Jogadores ainda relatam pouca chuva no começo; alguns dizem que ela aparece a partir do Capítulo III. Não é oficial.", "The 23/11 and 30/11 patches touched the weather. Players still report little rain early on; some say it starts from Chapter III. Not official."),
          ],
        ],
        L(
          i,
          "Glitches podem ser corrigidos a qualquer momento. Faça um save manual antes de testar qualquer um.",
          "Glitches can be patched at any time. Make a manual save before trying one.",
        ),
      ),
      fontes(i, FONTE.rockstarUpdates, FONTE.opgg, FONTE.gameinformer, FONTE.shack, FONTE.pushsquare, FONTE.notebookcheck, FONTE.dotesports),
    ],
    faq: (i) => [
      [L(i, "Qual a versão mais recente do GTA 6?", "What is the latest GTA 6 version?"), L(i, "1.003.001, de 08/12/2026, liberada em etapas.", "1.003.001, from 08/12/2026, rolling out in stages.")],
      [L(i, "O glitch de dinheiro da bolsa foi corrigido?", "Was the stash bag money glitch patched?"), L(i, "Até o patch de 30/11, não. A nota de 08/12 não o cita, mas ainda não há teste publicado depois dela.", "Not as of the 30/11 patch. The 08/12 note does not mention it, but there is no published test after it yet.")],
      [L(i, "Por que não chove no GTA 6?", "Why does it not rain in GTA 6?"), L(i, "Havia bug de clima preso, corrigido em parte em 23/11 e 30/11. Relatos de jogadores dizem que a chuva fica mais comum a partir do Capítulo III.", "There was a stuck-weather bug, partly fixed on 23/11 and 30/11. Players report rain becomes more common from Chapter III.")],
    ],
  },
];

export const dicaPorSlug = (s: string) => DICAS.find((d) => d.slug === s);
export const dicaPorSlugEn = (s: string) => DICAS.find((d) => d.slugEn === s);
export const urlDica = (d: Dica, i: Idioma) => (i === "en" ? `/en/tips/${d.slugEn}` : `/dicas/${d.slug}`);
