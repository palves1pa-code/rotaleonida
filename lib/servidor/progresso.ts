// Monta a página Progresso: o que o menu Progresso do jogo mostra (data/progresso.json, transcrito de vídeos de
// jogador) + o que a Rota Leonida já tinha (veículos, armas, pontos do mapa, coleções). Quando o menu do jogo não
// mostrou o item, entram os nossos dados, com a origem marcada. Roda só no servidor (build estático).
import "server-only";
import jogo from "@/data/progresso.json";
import catalogo from "@/data/veiculos.json";
import armasJson from "@/data/armas.json";
import variantesJson from "@/data/armas-variantes.json";
import raros from "@/public/data/raros.json";
import { PONTOS, pontoPorSlug } from "@/lib/dados";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { urlFotoVeiculo } from "@/lib/fotoVeiculo";
import { urlFotoArma } from "@/components/arsenal/FotoArma";
import { urlFoto, midia } from "@/lib/site";
import type { AbaPg, GrupoPg, ItemPg, LinkPg, SecaoPg } from "@/lib/progresso-jogo";
import type { Ponto } from "@/lib/tipos";

// ---------- dados do jogo ----------
interface ItemJ {
  nome: string | null;
  posicao?: number;
  descricao?: string | null;
  campos?: Record<string, string>;
  estatisticas?: Record<string, number>;
  nivelCorrida?: [number, number];
  ultimate?: boolean;
  progresso?: Record<string, number>;
  contadores?: string[];
  subitens?: unknown;
  total?: number;
}
interface CatJ { id: string; nome: string; descricao?: string | null; total?: number | null; itens?: ItemJ[]; progresso?: Record<string, number>; contadores?: string[] }
interface AbaJ { id: string; nome: string | null; total?: number | null; descricao?: string | null; categorias?: CatJ[]; itens?: ItemJ[] }
interface SecaoJ { id: string; nome: string; abas: AbaJ[] }
const SECOES_J = (jogo as unknown as { secoes: SecaoJ[] }).secoes;
const secJ = (id: string) => SECOES_J.find((s) => s.id === id)!;
const abaJ = (s: string, a: string) => secJ(s).abas.find((x) => x.id === a);

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\((?:19|20)(\d\d)\)/g, " $1 ")
    .replace(/'(\d\d)\b/g, " $1 ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const fmt = (n: number) => n.toLocaleString("pt-BR");
const um = (x: number) => Math.round(x * 10) / 10;

function camposJogo(i: ItemJ): [string, string][] {
  const c: [string, string][] = Object.entries(i.campos ?? {}).map(([k, v]) => [k, String(v)]);
  for (const [k, n] of Object.entries(i.progresso ?? {})) c.push([k, `${fmt(n)} no total`]);
  if (i.contadores?.length) c.push(["O jogo acompanha", i.contadores.join(", ")]);
  if (typeof i.total === "number") c.push(["Total no jogo", fmt(i.total)]);
  return c;
}

/** item só do jogo (sem nada nosso) */
function itemDoJogo(prefixo: string, i: ItemJ, k: number, extra?: Partial<ItemPg>): ItemPg {
  const campos = camposJogo(i);
  const stats = i.estatisticas ? Object.entries(i.estatisticas).map(([a, b]) => [a, um(b)] as [string, number]) : undefined;
  return {
    id: `${prefixo}:${i.nome ? norm(i.nome).replace(/ /g, "-") : `pos-${i.posicao ?? k}`}`,
    nome: i.nome ?? (i.ultimate ? "Recompensa da Ultimate Edition" : "Não descoberto"),
    descricao: i.descricao ?? null,
    origem: "jogo",
    ...(campos.length ? { campos } : {}),
    ...(stats?.length ? { stats } : {}),
    ...(i.nivelCorrida ? { nivelCorrida: i.nivelCorrida } : {}),
    ...(i.ultimate ? { ultimate: true } : {}),
    ...extra,
  };
}

function descricaoCat(c: CatJ): string | null {
  const partes = [c.descricao ?? ""];
  const p = Object.entries(c.progresso ?? {}).map(([k, n]) => `${k}: ${fmt(n)}`);
  if (p.length) partes.push(p.join(" · ") + ".");
  return partes.filter(Boolean).join(" ") || null;
}

const mapa = (cat: string, rotulo?: string): LinkPg => ({
  rotulo: rotulo ?? `Ver ${CATEGORIA_POR_ID[cat]?.nome.toLowerCase() ?? cat} no mapa`,
  href: `/?categoria=${cat}`,
});

// ---------- pontos do mapa ----------
const fotoPonto = (p: Ponto) => {
  const f = p.fotos.find((x) => x.tipo === "jogo") ?? p.fotos[0];
  return f ? urlFoto(f.arquivo) : null;
};
const linkPonto = (p: Ponto): LinkPg => (p.temPagina ? { rotulo: "Onde fica", href: `/local/${p.slug}` } : { rotulo: "Ver no mapa", href: `/?p=${p.slug}` });
const nomeCat = (c: string) => CATEGORIA_POR_ID[c]?.nome ?? c;

function itemPonto(p: Ponto, k: number): ItemPg {
  const campos: [string, string][] = [];
  if (p.subcategoria) campos.push(["Série", p.subcategoria]);
  const onde = [p.bairro, p.regiao].filter(Boolean).join(", ");
  if (onde) campos.push(["Onde", onde]);
  if (p.capitulo) campos.push(["Libera no capítulo", String(p.capitulo)]);
  return {
    id: `p:${p.id}`,
    nome: p.nome ?? `${nomeCat(p.categoria)} ${k + 1}`,
    foto: fotoPonto(p),
    // a descrição completa fica na página do ponto (mantém esta página leve)
    descricao: p.descricao && p.descricao.length <= 140 ? p.descricao : null,
    origem: "site",
    ...(campos.length ? { campos } : {}),
    links: [linkPonto(p)],
  };
}
const pontosDe = (cat: string) => PONTOS.filter((p) => p.categoria === cat);
const capaDe = (...cats: string[]) => {
  for (const c of cats) {
    const p = pontosDe(c).find((x) => x.fotos.length);
    if (p) return fotoPonto(p);
  }
  return null;
};

function grupoDoMapa(cat: string, nome?: string, descricao?: string | null): GrupoPg {
  const ps = pontosDe(cat);
  return {
    id: cat,
    nome: nome ?? nomeCat(cat),
    descricao: descricao ?? null,
    total: null,
    itens: ps.map(itemPonto),
    links: [mapa(cat)],
  };
}

// ---------- veículos ----------
interface Veic {
  id: string; nome: string; fabricante?: string; classe: string; standout?: boolean; conjunto?: string; inspiracao?: string;
  lugares?: number; tracao?: string; marchas?: number; era?: string; especialista?: string; stats?: Record<string, number>;
  road?: number; off?: number; venda?: number; registro?: number; regiao?: string; mapa?: string; acesso?: string;
}
const VEICULOS = (catalogo as unknown as { veiculos: Veic[] }).veiculos;

const CLASSE: Record<string, [string, string]> = {
  "Cupê": ["carros", "coupes"], Muscle: ["carros", "carros-potentes"], "Off-road": ["carros", "veiculos-off-road"],
  Picape: ["carros", "picapes"], "Sedã": ["carros", "sedans"], Esportivo: ["carros", "carros-esportivos"],
  "Clássico esportivo": ["carros", "carros-esportivos"], Superesportivo: ["carros", "supercarros"], SUV: ["carros", "suvs"],
  Van: ["carros", "vans"], Moto: ["motos-e-outros", ""], Bicicleta: ["motos-e-outros", ""], Barco: ["veiculos-aquaticos", ""],
  "Avião": ["aeronaves", ""], "Helicóptero": ["aeronaves", ""], Aeronave: ["aeronaves", ""],
  Comercial: ["servico", "caminhoes"], "Utilitário": ["servico", "veiculos-utilitarios"], "Emergência": ["servico", "veiculos-de-emergencia"],
  Militar: ["servico", "veiculos-militares"], Industrial: ["servico", "veiculos-industriais"], "Serviço": ["servico", "veiculos-de-transporte"],
};
const CONJUNTO: Record<string, string> = {
  "Leonida Man": "homem-de-leonida", Retro: "retros", "Ultra-Luxe": "ultraluxuosos", "Fine Art": "belas-artes",
  "Street Racer": "corrida-de-rua", "All-Terrain": "todos-os-terrenos", Girlypop: "poder-rosa", "Blinged Up": "ostentacao",
  "Ripped & Shredded": "poderosos-e-turbinados", Patriot: "patriotas", "Race Bikes": "motos-de-corrida", "Hot Rods": "hot-rods",
  "Swamp Style": "estilo-do-pantano", "Clout Chaser": "sede-de-fama", "DriveShaft Famous": "famosos-da-driveshaft",
  "Stock Car": "stock-car", Chopper: "choppers", "Pedal Power": "pedaladas-potentes", Topper: "promocionais",
  Mudder: "lamaceiros", "Demolition Derby": "corrida-de-demolicao", Throwback: "saudosistas", Donks: "donks",
  Lowriders: "lowriders", "Law & Order": "lei-e-ordem",
};

/** itens de veículos que o menu do jogo mostrou, por nome normalizado (com e sem fabricante) */
function indiceVeiculosJogo() {
  const m = new Map<string, { item: ItemJ; aba: string; cat: string }>();
  for (const a of secJ("veiculos").abas) {
    const add = (i: ItemJ, cat: string) => {
      if (!i.nome) return;
      m.set(norm(i.nome), { item: i, aba: a.id, cat });
      m.set(norm(i.nome.replace(/^\S+\s/, "")), { item: i, aba: a.id, cat });
    };
    for (const i of a.itens ?? []) add(i, "");
    for (const c of a.categorias ?? []) for (const i of c.itens ?? []) add(i, c.id);
  }
  return m;
}

function itemVeiculo(v: Veic, prefixo: string, doJogo?: ItemJ): ItemPg {
  const campos: [string, string][] = [];
  if (doJogo) campos.push(...camposJogo(doJogo));
  const add = (k: string, x: unknown) => x != null && x !== "" && !campos.some(([c]) => c === k) && campos.push([k, String(x)]);
  add("Fabricante", v.fabricante);
  add("Classe", v.classe);
  if (v.conjunto) add("Conjunto (distinto)", v.conjunto);
  add("Inspirado em", v.inspiracao);
  add("Lugares", v.lugares);
  add("Tração", v.tracao);
  add("Marchas", v.marchas);
  if (!doJogo) add("Era", v.era);
  if (!doJogo) add("Oficina especialista", v.especialista);
  if (v.venda) add("Venda", `$${fmt(v.venda)}`);
  if (v.registro) add("Registro", `$${fmt(v.registro)}`);
  add("Região", v.regiao);
  add("Como conseguir", v.acesso);
  const st = doJogo?.estatisticas
    ? Object.entries(doJogo.estatisticas).map(([a, b]) => [a, um(b)] as [string, number])
    : v.stats && Object.values(v.stats).some((x) => x > 0)
      ? ([
          ["Velocidade", v.stats.velocidade],
          ["Aceleração", v.stats.aceleracao],
          ["Manuseio no asfalto", v.stats.asfalto],
          ["Manuseio off-road", v.stats.terra],
          ["Durabilidade", v.stats.resistencia],
        ].filter(([, x]) => typeof x === "number").map(([a, x]) => [a, um((x as number) / 10)]) as [string, number][])
      : undefined;
  const nivel: [number, number] | null = doJogo?.nivelCorrida ?? (v.road && v.off ? [v.off, v.road] : null);
  const links: LinkPg[] = [];
  const p = v.mapa ? pontoPorSlug(v.mapa) : null;
  if (p) links.push(linkPonto(p));
  if (!["Barco", "Avião", "Helicóptero", "Aeronave", "Bicicleta"].includes(v.classe)) links.push({ rotulo: "Comparar na Garagem ideal", href: "/garagem" });
  return {
    id: `${prefixo}:${v.id}`,
    nome: doJogo?.nome ?? v.nome,
    foto: urlFotoVeiculo(v.id),
    descricao: doJogo?.descricao ?? null,
    origem: doJogo ? "jogo" : "site",
    campos,
    ...(st?.length ? { stats: st } : {}),
    ...(nivel ? { nivelCorrida: nivel } : {}),
    ...(v.standout ? {} : {}),
    links,
  };
}

const porNome = (a: ItemPg, b: ItemPg) => (a.origem === b.origem ? a.nome.localeCompare(b.nome, "pt-BR") : a.origem === "jogo" ? -1 : 1);

function secaoVeiculos(): SecaoPg {
  const idx = indiceVeiculosJogo();
  const usados = new Set<ItemJ>();
  const achar = (v: Veic) => {
    const nomes = [v.nome, v.fabricante ? `${v.fabricante} ${v.nome}` : ""].filter(Boolean).map(norm);
    for (const n of nomes) {
      const r = idx.get(n);
      if (r && !usados.has(r.item)) return r;
    }
    return null;
  };

  // abas/categorias do jogo, enchidas com os nossos veículos
  const abas: AbaPg[] = secJ("veiculos").abas.map((a) => ({
    id: a.id,
    nome: a.nome ?? a.id,
    descricao: a.descricao ?? null,
    total: a.total ?? null,
    ...(a.categorias?.length
      ? { grupos: a.categorias.map((c) => ({ id: c.id, nome: c.nome, descricao: descricaoCat(c), total: c.total ?? null, itens: [] as ItemPg[] })) }
      : { itens: [] as ItemPg[] }),
  }));
  const aba = (id: string) => abas.find((x) => x.id === id)!;
  const destino = (abaId: string, catId: string) => {
    const a = aba(abaId);
    return a.grupos ? (a.grupos.find((g) => g.id === catId) ?? a.grupos[0]).itens : a.itens!;
  };

  for (const v of VEICULOS) {
    if (v.conjunto) {
      const g = CONJUNTO[v.conjunto];
      const r = achar(v);
      if (r) usados.add(r.item);
      destino("distintos", g ?? "").push(itemVeiculo(v, "vd", r?.aba === "distintos" ? r.item : undefined));
      continue;
    }
    const r = achar(v);
    if (r && r.aba !== "distintos") {
      usados.add(r.item);
      destino(r.aba, r.cat).push(itemVeiculo(v, "v", r.item));
    } else {
      const [ab, cat] = CLASSE[v.classe] ?? ["servico", "veiculos-de-transporte"];
      destino(ab, cat).push(itemVeiculo(v, "v"));
    }
  }
  // itens do jogo sem par na nossa lista (inclui recompensas da Ultimate Edition)
  for (const a of secJ("veiculos").abas) {
    const pref = a.id === "distintos" ? "vd" : "v";
    for (const i of a.itens ?? []) if (!usados.has(i)) destino(a.id, "").push(itemDoJogo(pref, i, 0));
    for (const c of a.categorias ?? []) for (const [k, i] of (c.itens ?? []).entries()) if (!usados.has(i)) destino(a.id, c.id).push(itemDoJogo(pref, i, k));
  }
  for (const a of abas) {
    a.itens?.sort(porNome);
    for (const g of a.grupos ?? []) g.itens.sort(porNome);
  }
  aba("distintos").descricao =
    "Distintos são versões únicas de veículos, cada uma num lugar de Leonida. O jogo separa em 25 conjuntos; achar todos conta para os 100%.";
  aba("distintos").links = [mapa("veiculos-raros", "Ver veículos raros no mapa"), { rotulo: "Carros abandonados do Wyman", href: "/?categoria=carros-wyman" }];
  aba("carros").links = [{ rotulo: "Garagem ideal: comparar atributos", href: "/garagem" }];

  const capa = urlFotoVeiculo(VEICULOS.find((v) => v.classe === "Superesportivo" && urlFotoVeiculo(v.id))?.id ?? "") ?? null;
  const total = abas.reduce((s, a) => s + (a.total ?? 0), 0);
  return {
    id: "veiculos",
    nome: "Veículos",
    resumo: "Carros por categoria, motos, barcos, aeronaves, serviço e os 280 distintos, com atributos e nível de corrida.",
    capa,
    total,
    rotuloTotal: "veículos",
    abas,
    links: [{ rotulo: "Garagem ideal", href: "/garagem" }],
  };
}

// ---------- armas ----------
interface Arma {
  id: string; nome: string; original: string; tipo: string; fabricante?: string; preco?: number | null; comoObter?: string | null;
  carregador?: number; inspiradaEm?: string; atributos?: Record<string, number>; foto?: string | null; descricao?: string; modificavel?: string;
}
interface Variante {
  id: string; nome: string; base: string; obter: string; preco?: number | null; atributos?: Record<string, number>; carregador?: number;
  mg?: string; comoObter?: string; perdivel?: boolean | string; nomeMapa?: string; ondeMapa?: string;
}
const ARMAS = (armasJson as unknown as { armas: Arma[]; tipos: { id: string; nome: string }[] });
const VARIANTES = variantesJson as unknown as { obter: Record<string, string>; variantes: Variante[] };
const FOTOS_RAROS = raros as unknown as Record<string, { fotos?: number }>;
const ATR: [string, string][] = [["dano", "Dano"], ["precisao", "Precisão"], ["manuseio", "Manuseio"], ["alcance", "Alcance"]];
const statsArma = (a?: Record<string, number>) => (a ? ATR.filter(([k]) => typeof a[k] === "number").map(([k, n]) => [n, um(a[k])] as [string, number]) : undefined);

function secaoArmas(): SecaoPg {
  const doJogo = new Map<string, ItemJ>();
  for (const a of secJ("armas").abas) for (const i of a.itens ?? []) if (i.nome) doJogo.set(norm(i.nome), i);
  const usados = new Set<ItemJ>();
  const achar = (...nomes: (string | undefined)[]) => {
    for (const n of nomes) {
      const i = n ? doJogo.get(norm(n)) : undefined;
      if (i && !usados.has(i)) return (usados.add(i), i);
    }
    return undefined;
  };

  const itemArma = (a: Arma): ItemPg => {
    const j = achar(a.nome, a.original);
    const campos: [string, string][] = j ? camposJogo(j) : [];
    const add = (k: string, x: unknown) => x != null && x !== "" && !campos.some(([c]) => c === k) && campos.push([k, String(x)]);
    if (!j) add("Nome original", a.original !== a.nome ? a.original : null);
    add("Marca", a.fabricante);
    add("Tamanho do carregador", a.carregador);
    add("Inspirada em", a.inspiradaEm);
    if (a.preco) add("Preço", `$${fmt(a.preco)}`);
    add("Como conseguir", a.comoObter);
    const st = j?.estatisticas ? Object.entries(j.estatisticas).map(([k, n]) => [k, um(n)] as [string, number]) : statsArma(a.atributos);
    return {
      id: `a:${a.id}`,
      nome: j?.nome ?? a.nome,
      foto: urlFotoArma(a),
      descricao: j?.descricao ?? a.descricao ?? null,
      origem: j ? "jogo" : "site",
      campos,
      ...(st?.length ? { stats: st } : {}),
      links: [{ rotulo: "Montar no Arsenal", href: "/arsenal" }],
    };
  };

  const tipos = ARMAS.tipos.filter((t) => !["corpo-a-corpo", "arremessaveis"].includes(t.id));
  const armasJ = abaJ("armas", "armas")!;
  const abaArmas: AbaPg = {
    id: "armas",
    nome: "Armas",
    total: armasJ.total ?? null,
    descricao: "Armas de fogo por tipo.",
    grupos: tipos
      .map((t) => ({ id: t.id, nome: t.nome, total: null, itens: ARMAS.armas.filter((a) => a.tipo === t.id).map(itemArma).sort(porNome) }))
      .filter((g) => g.itens.length),
  };
  const corpo: AbaPg = {
    id: "corpo-a-corpo",
    nome: "Corpo a corpo",
    total: abaJ("armas", "corpo-a-corpo")?.total ?? null,
    itens: ARMAS.armas.filter((a) => a.tipo === "corpo-a-corpo").map(itemArma).sort(porNome),
  };
  const expl: AbaPg = {
    id: "explosivos",
    nome: "Explosivos",
    total: abaJ("armas", "explosivos")?.total ?? null,
    itens: ARMAS.armas.filter((a) => a.tipo === "arremessaveis").map(itemArma).sort(porNome),
  };
  // itens do jogo sem par
  for (const [abaId, alvo] of [["armas", null], ["corpo-a-corpo", corpo], ["explosivos", expl]] as const) {
    for (const [k, i] of (abaJ("armas", abaId)?.itens ?? []).entries()) {
      if (usados.has(i)) continue;
      const it = itemDoJogo("a", i, k);
      if (alvo) alvo.itens!.push(it);
      else (abaArmas.grupos![0].itens).push(it);
    }
  }

  const nomeBase = new Map(ARMAS.armas.map((a) => [a.id, a.nome]));
  const varJ = new Map((abaJ("armas", "variantes")?.itens ?? []).filter((i) => i.nome).map((i) => [norm(i.nome!), i]));
  const VAR_JOGO: Record<string, string> = {
    "donnies-h-l-38": "H&L .38 do Donnie", "duval-signature-es9": "ES9 Signature do Duval", "caminos-signature-k17": "K17 Signature da Caminos",
  };
  const armaPorId = new Map(ARMAS.armas.map((a) => [a.id, a]));
  const variantes: ItemPg[] = VARIANTES.variantes.map((v) => {
    const j = VAR_JOGO[v.id] ? varJ.get(norm(VAR_JOGO[v.id])) : undefined;
    if (j) varJ.delete(norm(j.nome!));
    const campos: [string, string][] = [];
    if (nomeBase.get(v.base)) campos.push(["Arma base", nomeBase.get(v.base)!]);
    campos.push(["Como conseguir", VARIANTES.obter[v.obter] ?? v.obter]);
    if (v.comoObter) campos.push(["Detalhe", v.comoObter]);
    if (v.ondeMapa) campos.push(["Onde", v.ondeMapa]);
    if (v.preco) campos.push(["Preço", `$${fmt(v.preco)}`]);
    if (v.carregador) campos.push(["Tamanho do carregador", String(v.carregador)]);
    if (v.perdivel) campos.push(["Perdível", "Sim: pegue antes de avançar na história"]);
    const base = armaPorId.get(v.base);
    const foto = v.mg && (FOTOS_RAROS[v.mg]?.fotos ?? 0) > 0 ? midia(`/midia/r/${v.mg}-1.webp`) : base ? urlFotoArma(base) : null;
    const st = j?.estatisticas ? Object.entries(j.estatisticas).map(([k, n]) => [k, um(n)] as [string, number]) : statsArma(v.atributos);
    if (j) campos.unshift(...camposJogo(j), ["Nome original", v.nome]);
    const links: LinkPg[] = v.mg ? [{ rotulo: "Ver no mapa", href: `/?p=${v.mg}` }] : [];
    return {
      id: `av:${v.id}`, nome: j?.nome ?? v.nome, foto, descricao: j?.descricao ?? null, origem: j ? "jogo" : "site", campos,
      ...(st?.length ? { stats: st } : {}), links,
    } satisfies ItemPg;
  });
  // variantes que o menu do jogo mostrou com nome em português
  for (const [k, i] of [...varJ.values()].entries()) variantes.unshift(itemDoJogo("av", i, k));
  variantes.sort(porNome);

  return {
    id: "armas",
    nome: "Armas",
    resumo: "Armas de fogo, corpo a corpo, explosivos e as 130 variantes notáveis, com atributos e onde conseguir.",
    capa: urlFotoArma(ARMAS.armas.find((a) => a.id === "klose-k17-mcd") ?? ARMAS.armas.find((a) => a.foto)!),
    total: [abaArmas, corpo, expl].reduce((s, a) => s + (a.total ?? 0), 0) + (abaJ("armas", "variantes")?.total ?? 0),
    rotuloTotal: "armas e variantes",
    abas: [
      abaArmas,
      corpo,
      expl,
      {
        id: "variantes",
        nome: "Variantes",
        total: abaJ("armas", "variantes")?.total ?? null,
        descricao: "Versões únicas de armas, com pintura e atributos próprios. Variantes notáveis encontradas contam nas Estatísticas do jogo.",
        itens: variantes,
        links: [mapa("armas-unicas", "Ver variantes no mapa"), mapa("armas", "Lojas de armas no mapa")],
      },
    ],
    links: [{ rotulo: "Arsenal: monte seu loadout", href: "/arsenal" }],
  };
}

// ---------- seções que vêm (quase) só do jogo ----------
function abasDoJogo(secao: string, links: Record<string, LinkPg[]> = {}, extraItens: Record<string, ItemPg[]> = {}): AbaPg[] {
  return secJ(secao).abas.map((a) => {
    const pref = `${secao}:${a.id}`;
    const base: AbaPg = {
      id: a.id,
      nome: a.nome ?? "Outros",
      descricao: a.descricao ?? (a.total == null && !a.itens?.length && !a.categorias?.length ? "Os vídeos do menu do jogo ainda não mostraram esta lista. Vamos completando." : null),
      total: a.total ?? null,
      ...(links[a.id] ? { links: links[a.id] } : {}),
    };
    if (a.categorias?.length) {
      base.grupos = a.categorias.map((c) => ({
        id: c.id,
        nome: c.nome,
        descricao: descricaoCat(c),
        total: c.total ?? null,
        itens: (c.itens ?? []).map((i, k) => itemDoJogo(`${pref}:${c.id}`, i, k)),
      }));
    } else {
      base.itens = [...(a.itens ?? []).map((i, k) => itemDoJogo(pref, i, k)), ...(extraItens[a.id] ?? [])];
    }
    return base;
  });
}

/** liga itens do jogo (por nome) a categorias do mapa */
function ligar(abas: AbaPg[], porNome: Record<string, string[]>) {
  for (const a of abas)
    for (const i of a.itens ?? []) {
      const cats = porNome[i.nome];
      if (cats) i.links = [...(i.links ?? []), ...cats.map((c) => mapa(c))];
    }
  return abas;
}

function secaoColecoes(): SecaoPg {
  const abas = abasDoJogo("colecoes", {
    "tesouros-do-kenton": [mapa("tesouro"), mapa("dobroes")],
    "locais-de-waink": [mapa("easter-eggs", "Ver curiosidades no mapa"), mapa("murais")],
  });
  // Cartas: as 18 séries do jogo com as nossas cartas do mapa
  const cartas = abas.find((a) => a.id === "cartas-colecionaveis")!;
  const doJogo = cartas.grupos ?? [];
  const series = new Map<string, Ponto[]>();
  for (const p of pontosDe("cartas")) if (p.subcategoria) series.set(p.subcategoria, [...(series.get(p.subcategoria) ?? []), p]);
  cartas.grupos = [...series.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([serie, ps]) => {
      const j = doJogo.find((g) => norm(g.nome).includes(norm(serie)) || norm(serie).includes(norm(g.nome).replace(/^artistas do /, "")));
      const itens = ps.map(itemPonto);
      for (const ij of j?.itens ?? []) {
        const igual = itens.find((x) => norm(x.nome) === norm(ij.nome));
        if (igual) Object.assign(igual, { descricao: ij.descricao, campos: [...(ij.campos ?? []), ...(igual.campos ?? [])], origem: "jogo" as const });
        else itens.unshift(ij);
      }
      return { id: `cartas-${norm(serie).replace(/ /g, "-")}`, nome: j?.nome ?? serie, descricao: j?.descricao ?? null, total: j?.total ?? null, itens, links: [mapa("cartas")] };
    });
  cartas.descricao = "As 18 séries de cartas colecionáveis, com onde fica cada carta.";
  ligar(abas, {
    "Descobertas subaquáticas": ["tesouro"],
    "Revistas, livros e gibis": ["leituras"],
    "Meditações": ["meditacao"],
    "Carros do Wyman": ["carros-wyman"],
  });
  // O que o site tem e o menu do jogo agrupa em outros lugares
  abas.push({
    id: "mais",
    nome: "Mais no mapa",
    total: null,
    descricao: "Colecionáveis que mapeamos e que contam para os 100%: relógios e visuais únicos, dobrões, meteoritos, flamingos, leituras e mais.",
    grupos: ["visuais-unicos", "dobroes", "meteoritos", "flamingos", "leituras", "playlists", "murais", "meditacao", "easter-eggs", "carros-wyman"]
      .filter((c) => pontosDe(c).length)
      .map((c) => grupoDoMapa(c)),
    links: [{ rotulo: "Guias de coleções", href: "/colecoes" }, { rotulo: "Easter eggs", href: "/easter-eggs" }],
  });
  return {
    id: "colecoes",
    nome: "Coleções",
    resumo: "Tesouros do Kenton, as 18 séries de cartas, locais do WAiNK, exploração e tudo que mapeamos para os 100%.",
    capa: capaDe("cartas", "tesouro"),
    total: pontosDe("cartas").length,
    rotuloTotal: "cartas no mapa",
    abas,
    links: [{ rotulo: "Coleções", href: "/colecoes" }],
  };
}

function secaoAtividades(): SecaoPg {
  const abas = abasDoJogo("atividades", {
    esportes: [mapa("esportes", "Esportes e corridas no mapa")],
    corridas: [mapa("corridas")],
    "desafios-de-corrida": [mapa("corridas")],
    "estandes-de-tiro": [mapa("estandes-tiro")],
    jogos: [mapa("fliperamas")],
    "drones-da-top-fun": [mapa("drones")],
  });
  ligar(abas, {
    Pesca: ["pesca"], Basquete: ["basquete"], Sinuca: ["sinuca"],
    "Minigolfe King Gator": ["golfe"], "Minigolfe Frontier": ["golfe"],
    "Saltos acrobáticos": ["saltos"], "Ponte aérea": ["sob-pontes"], "Voos de faca": ["voo-faca"], "Base jumps": ["base-jump"],
  });
  for (const a of abas) for (const i of a.itens ?? []) if (/golfe/i.test(i.nome) && !i.links) i.links = [mapa("golfe")];
  return {
    id: "atividades",
    nome: "Atividades",
    resumo: "Esportes, corridas, estandes de tiro, fliperamas, acrobacias e drones, com o total de cada uma.",
    capa: capaDe("basquete", "golfe", "corridas"),
    total: abas.reduce((s, a) => s + (a.total ?? 0), 0),
    rotuloTotal: "atividades",
    abas,
  };
}

function secaoRoubos(): SecaoPg {
  const abas = abasDoJogo("roubos", { roubos: [mapa("bancos"), mapa("cofres"), mapa("caixas-eletronicos"), mapa("containers-scoop"), mapa("caixas-scoop")] });
  ligar(abas, {
    "Lojas de conveniência": ["lojas-assalto"], "Lojas de bebidas": ["lojas-assalto"], "Lanchonetes de fast-food": ["lojas-assalto", "lanchonetes"],
    Joalherias: ["joalherias"], "Lojas de penhores": ["penhores"], "Agências de empréstimo": ["agiotas"],
  });
  for (const a of abas) for (const i of a.itens ?? []) i.links = i.links?.filter((l) => pontosDe(l.href.split("=")[1]).length);
  return { id: "roubos", nome: "Roubos", resumo: "Lojas, joalherias, penhores e agências: quantos lugares dá para roubar em cada tipo.", capa: capaDe("lojas-assalto", "joalherias"), total: abas[0].total, rotuloTotal: "tipos de roubo", abas };
}

function secaoSimples(id: string, resumo: string, capa: string | null, rotuloTotal: string, links: Record<string, LinkPg[]> = {}): SecaoPg {
  const abas = abasDoJogo(id, links);
  const s = secJ(id);
  const total = abas.reduce((t, a) => t + (a.total ?? 0), 0);
  return { id, nome: s.nome, resumo, capa, total: total || null, rotuloTotal, abas };
}

function secaoEstatisticas(): SecaoPg {
  const abas = abasDoJogo("estatisticas");
  const geral = secJ("estatisticas").abas.find((a) => a.id === "geral") as AbaJ & { paginas?: string[] };
  if (geral?.paginas) abas[0].descricao = `No jogo, as estatísticas ficam em páginas: ${geral.paginas.join(", ")}.`;
  for (const a of abas.slice(1)) if (!a.itens?.length) a.descricao = `Estatísticas pessoais de ${a.nome}: dinheiro ganho e gasto, crimes, tempo de jogo. Cada save tem as suas.`;
  return {
    id: "estatisticas",
    nome: "Estatísticas",
    resumo: "O que conta para os 100%: veículos distintos, variantes de armas e afiliações de academia.",
    capa: capaDe("pontos-turisticos"),
    total: null,
    abas,
    links: [{ rotulo: "Platina e 100%", href: "/conquistas" }],
  };
}

export function secoesProgresso(): SecaoPg[] {
  const historia: SecaoPg = {
    id: "historia",
    nome: "Resumo da história",
    resumo: "As missões de cada capítulo, com o resumo oficial do jogo e o que dá para perder.",
    capa: capaDe("governo", "pontos-turisticos"),
    total: null,
    abas: [],
    href: "/?aba=historia",
  };
  const extras: SecaoPg[] = [
    { id: "conquistas", nome: "Platina e 100%", resumo: "Troféus, checklist dos 100% com rota por condado, easter eggs e a sua retrospectiva.", capa: capaDe("atracoes", "parques"), total: null, abas: [], href: "/conquistas" },
    { id: "easter-eggs", nome: "Easter eggs", resumo: "Curiosidades e segredos de Leonida, com onde ver cada um.", capa: capaDe("easter-eggs"), total: pontosDe("easter-eggs").length || null, rotuloTotal: "no mapa", abas: [], href: "/easter-eggs" },
  ];
  // Capas próprias (fotos do jogo do site, 960×820, em /midia/progresso)
  return [
    secaoEstatisticas(),
    secaoVeiculos(),
    secaoArmas(),
    secaoSimples("animais", "Caça, pesca e os bichos de Leonida: o jogo conta cada espécie que você encontra.", capaDe("natureza", "parques"), "espécies", {
      pesca: [mapa("pesca")],
      caca: [mapa("natureza", "Áreas de natureza no mapa")],
    }),
    secaoSimples("equipamento", "Binóculos, lanterna, detector de metal e os outros itens que o Jason e a Lucia carregam.", capaDe("eletronicos", "lojas"), "itens"),
    secaoColecoes(),
    secaoAtividades(),
    secaoSimples("contatos", "As pessoas que ligam para o Jason e a Lucia e o que cada uma oferece.", capaDe("bares", "restaurantes"), "contatos"),
    secaoSimples("gangues", "As gangues de Leonida, as operações de cada uma e o que dá para roubar delas.", capaDe("laboratorios", "esconderijos", "industria"), "gangues", {
      gangues: [mapa("laboratorios")],
    }),
    secaoRoubos(),
    secaoSimples("desafios", "Desafios de combate, crime, exploração, exercícios, compras e esportes.", capaDe("estandes-tiro", "armas", "atracoes"), "desafios de combate"),
    historia,
    ...extras,
  ].map((s) => ({ ...s, capa: midia(`/midia/progresso/capa-${s.id === "historia" ? "resumo-da-historia" : s.id}.webp`) }));
}
