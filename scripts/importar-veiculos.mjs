// Catálogo de veículos (modelos base e Standouts) para a Oficina, o comparador e o catálogo.
//
// Uso: node scripts/importar-veiculos.mjs gtt-detail.json gtt-rows.json gtab-fichas.json [wiki-list.json]
//   gtt-detail.json / gtt-rows.json  fichas do banco de veículos do GTATracker (gtatracker.gg/vi/db/vehicles,
//                                    uso autorizado): atributos 0 a 10, classe, tração, lugares, "Based on".
//   gtab-fichas.json                 fichas da GTABase (gtabase.com/gta-6/vehicles, uso autorizado pelo dono do
//                                    projeto, com crédito), já extraídas do HTML: { slug: { nome, standout, campos,
//                                    road, off, local, descricao } }.
//   wiki-list.json                   lista de modelos da GTA Wiki (API MediaWiki), só para confirmar modelos.
//
// Saídas:
//   data/veiculos.json         catálogo completo (servidor: Oficina e comparador)
//   public/data/veiculos.json  catálogo compacto (navegador: lista com filtros)
//
// Regras: sem números ou locais inventados. Atributos do GTATracker têm prioridade (fonte que já usávamos);
// a GTABase completa o que falta. Entradas do GTATracker de antes do lançamento (nome de carro real, relatos
// da comunidade, só trailer) ficam de fora se nenhuma outra fonte confirmar o modelo no jogo.
// Standouts sem coordenada utilizável não viram ponto no mapa: aparecem só no catálogo, com a região.
import { readFile, writeFile } from "node:fs/promises";
import { corrigirNome } from "./correcoes-veiculos.mjs";

const raiz = new URL("../", import.meta.url);
const [arqGttDet, arqGttRows, arqGtab, arqWiki] = process.argv.slice(2);
if (!arqGttDet || !arqGttRows || !arqGtab) {
  console.error("Uso: node scripts/importar-veiculos.mjs gtt-detail.json gtt-rows.json gtab-fichas.json [wiki-list.json]");
  process.exit(1);
}
const lerAbs = async (p) => JSON.parse(await readFile(p, "utf8"));
const ler = async (p) => JSON.parse(await readFile(new URL(p, raiz), "utf8"));
const gttDet = await lerAbs(arqGttDet);
const gttRows = Object.fromEntries((await lerAbs(arqGttRows)).map((r) => [r.slug, r]));
const gtab = await lerAbs(arqGtab);
const wiki = arqWiki ? (await lerAbs(arqWiki)).W : [];
const previa = await ler("data/gtatracker-previa.json");
const pontos = await ler("data/pontos.json");
const regioes = await ler("data/fontes/gtadb-regions.json");

// ---------- utilidades ----------
const tokens = (s) =>
  (s ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’"]/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const chave = (s) => [...new Set(tokens(s))].sort().join(" ");
const slugify = (s) => tokens(s).join("-");
const num = (s) => {
  const n = Number(String(s ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
};
const dinheiro = (s) => (/\$\s*[\d,]+/.test(s ?? "") ? Number(s.replace(/[^\d]/g, "")) : null);

const CLASSE = {
  Coupes: "Cupê", Muscle: "Muscle", "Off-Road": "Off-road", Pickups: "Picape", "Pickup Trucks": "Picape", Sedans: "Sedã",
  Sports: "Esportivo", "Sports Classics": "Clássico esportivo", "Sports Classic": "Clássico esportivo", Super: "Superesportivo",
  SUVs: "SUV", Vans: "Van", Compacts: "Compacto", Motorcycles: "Moto", Cycles: "Bicicleta", Boats: "Barco",
  Helicopters: "Helicóptero", Planes: "Avião", Commercial: "Comercial", Industrial: "Industrial", Utility: "Utilitário",
  Service: "Serviço", Emergency: "Emergência", Military: "Militar",
};
// classe pela página de lista da GTABase (quando a ficha não traz)
const CLASSE_LISTA = {
  boats: "Barco", commercial: "Comercial", coupes: "Cupê", cycles: "Bicicleta", emergency: "Emergência", helicopters: "Helicóptero",
  industrial: "Industrial", military: "Militar", motorcycles: "Moto", muscle: "Muscle", "off-road": "Off-road", pickups: "Picape",
  planes: "Avião", sedans: "Sedã", service: "Serviço", sports: "Esportivo", "sports-classic": "Clássico esportivo", super: "Superesportivo",
  suvs: "SUV", utility: "Utilitário", vans: "Van",
};
const TRACAO = { RWD: "Tração traseira", FWD: "Tração dianteira", AWD: "Tração integral", "4WD": "4x4" };
const ESPECIALISTA = {
  Tuner: "Tuner", Muscle: "Muscle", "Off-Road": "Off-road", "Off-road": "Off-road", Luxury: "Luxo", Lowrider: "Lowrider",
  Lowriders: "Lowrider", "Hot Rod": "Hot rod", Chopper: "Chopper", Donk: "Donk", "Dirt Bike": "Motos de trilha", "Dirt Bikes": "Motos de trilha",
  Sport: "Esportivo", Sports: "Esportivo", Superbike: "Superbike",
};
const RASTREADOR = { None: "Nenhum", Standard: "Padrão", Advanced: "Avançado" };
const ACESSO = (v) =>
  !v ? null : /keyless/i.test(v) ? "Sem chave (clonador de chave)" : /^key$/i.test(v) ? "Chave" : /unlock/i.test(v) ? "Destrancado" : /lock/i.test(v) ? "Trancado" : v;
const ERA = (v) =>
  v
    ? v
        .replace(/^(\d{4})s\s+/, "Anos $1 · ")
        .replace(/Current$/, "atual").replace(/Modern$/, "moderno").replace(/Restored$/, "restaurado")
        .replace(/Antique$/, "antigo").replace(/Classic$/, "clássico")
    : null;
const especialista = (v) => {
  if (!v || /^none/i.test(v)) return null;
  const m = v.match(/^([^(]+?)\s*(?:\((.+)\))?$/);
  const tipo = ESPECIALISTA[m[1].trim()] ?? m[1].trim();
  return m[2] ? `${tipo} (${m[2]})` : tipo;
};
const ATR = { Speed: "velocidade", Acceleration: "aceleracao", "Asphalt Handling": "asfalto", "Off-Road Handling": "terra", Strength: "resistencia" };
const statsDe = (obj) => {
  if (!obj) return null;
  const out = {};
  for (const [k, id] of Object.entries(ATR)) {
    const v = Number(obj[k]);
    if (!Number.isFinite(v)) return null; // atributos incompletos: fica sem
    out[id] = Math.round(v * 10);
  }
  return out;
};

// Nomes de lugares (polígonos do gtadb, CC BY 4.0) para dizer a região de cada Standout, com as nossas palavras
const lugares = [...new Set([...regioes.flatMap((r) => [r.name, r.municipality]), ...pontos.flatMap((p) => [p.bairro, p.regiao])].filter(Boolean))]
  .filter((n) => n.length > 3 && n !== "Leonida")
  .sort((a, b) => b.length - a.length);
const regiaoDoTexto = (t) => {
  if (!t) return null;
  for (const n of lugares) if (new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(t)) return n;
  return null;
};

// Pontos de veículos do nosso mapa (Map Genie): liga pelo nome
const CATS_MAPA = new Set(["veiculos-raros", "veiculos-randy", "veiculos-moses", "carros-wyman"]);
const doMapa = new Map();
for (const p of pontos) if (CATS_MAPA.has(p.categoria) && p.nome && !doMapa.has(chave(p.nome))) doMapa.set(chave(p.nome), p);
// sem a marca (as fontes às vezes divergem: Camus/Canis Kamacho, Taci Ragno...): só quando o nome é único
const doMapaSemMarca = new Map();
for (const p of pontos) {
  if (!CATS_MAPA.has(p.categoria) || !p.nome || p.categoria === "carros-wyman") continue;
  const k = chave(p.nome.split(" ").slice(1).join(" "));
  doMapaSemMarca.set(k, doMapaSemMarca.has(k) && doMapaSemMarca.get(k).nome !== p.nome ? null : doMapaSemMarca.get(k) ?? p);
}
const ligados = new Set();

// ---------- GTABase ----------
const fichasGtab = Object.values(gtab).map((g) => {
  const c = g.campos ?? {};
  const fab = c.Manufacturer?.trim() || null;
  const nome = corrigirNome(g.nome && fab && !g.nome.startsWith(fab) ? `${fab} ${g.nome}` : g.nome);
  const classe = CLASSE[(c["Vehicle Class"] ?? "").split(",")[0].trim()] ?? CLASSE_LISTA[g.listaClasse] ?? null;
  return {
    origem: g.slug,
    nome,
    fabricante: fab,
    classe,
    standout: !!g.standout,
    conjunto: c["Standout Set"] || null,
    modelo: c["Base Model"] ? corrigirNome(c["Base Model"]) : null,
    inspiracao: c["Based on (Real Life)"] || null,
    lugares: num(c.Seats),
    carga: num(c.Storage),
    tracao: TRACAO[c["Drive Train"]] ?? null,
    marchas: num(c.Gears),
    ano: num(c["Model Year"]),
    massa: num(c["Mass / Weight"]),
    era: ERA(c.Era),
    especialista: especialista(c["Specialist (Mod Shop)"]),
    acesso: ACESSO(c.Access),
    rastreador: RASTREADOR[c.Tracker] ?? null,
    registravel: c["Can Be Registered"] === "Yes" ? true : c["Can Be Registered"] === "No" ? false : null,
    venda: dinheiro(c["Sell Value (Stolen)"]),
    registro: dinheiro(c["Story Mode Price"]),
    regiao: g.standout ? regiaoDoTexto(g.local || g.descricao) : null,
    // a GTABase lista a missão "Randy's Wish List" entre as aparições do veículo
    listaRandy: /Randy's Wish List/i.test(g.missoes ?? "") || null,
    stats: statsDe(c),
    road: g.road ?? null,
    off: g.off ?? null,
  };
});
const gtabPorChave = new Map(fichasGtab.map((g) => [chave(g.nome), g]));
// sem o fabricante (GTATracker e GTABase às vezes divergem na marca, ex.: Piccia/Grotti Furia)
const soModelo = new Map();
for (const g of fichasGtab) {
  if (g.standout) continue;
  const k = chave(g.nome.replace(g.fabricante ?? "", ""));
  soModelo.set(k, soModelo.has(k) ? null : g);
}
const wikiModelos = new Set(wiki.map(([, , n]) => chave(n)));

// ---------- GTATracker (atributos já usados na Oficina) ----------
const veiculos = [];
const usadosGtab = new Set();
const fora = [];
const diferencas = [];
for (const [slug, det] of Object.entries(gttDet)) {
  const stats = statsDe(det.stats);
  if (!stats) continue;
  const row = gttRows[slug] ?? {};
  const f = det.facts ?? {};
  const nomeGtt = corrigirNome(row.name ?? slug);
  const noJogo = /in the game/i.test(f["Confirmed from"] ?? "");
  const fab = corrigirNome(f.Manufacturer ?? row.maker ?? null);
  // nomes do GTATracker sempre começam pela marca: sem ela, sobra o modelo
  const modelo = nomeGtt.split(" ").slice(1).join(" ");
  const g = gtabPorChave.get(chave(nomeGtt)) ?? soModelo.get(chave(modelo)) ?? null;
  const naWiki = wikiModelos.has(chave(modelo));
  if (!noJogo && !g && !naWiki) {
    fora.push(nomeGtt);
    continue;
  }
  if (g) usadosGtab.add(g.origem);
  const road = num(det.specs?.["Road Rating"]);
  const off = num(det.specs?.["Off-Road Rating"]);
  if (g?.stats && Object.keys(stats).some((k) => Math.abs(stats[k] - g.stats[k]) > 0)) diferencas.push(`${nomeGtt}: atributos`);
  const offAlt = g && g.off && off && g.off !== off ? g.off : null;
  if (offAlt) diferencas.push(`${nomeGtt}: fora de estrada ${off} (GTATracker) x ${g.off} (GTABase)`);
  veiculos.push({
    ...(g ?? {}),
    id: slug, // slugs do GTATracker: os mesmos ids de antes na Oficina
    nome: g?.nome ?? nomeGtt,
    fabricante: g?.fabricante ?? fab ?? nomeGtt.split(" ")[0],
    classe: g?.classe ?? CLASSE[f.Class ?? row.cls] ?? f.Class ?? null,
    standout: false,
    inspiracao: g?.inspiracao ?? (f["Based on"] && f["Based on"] !== "None" ? f["Based on"] : null),
    lugares: g?.lugares ?? num(f.Seats),
    tracao: g?.tracao ?? TRACAO[f.Drivetrain] ?? null,
    marchas: g?.marchas ?? num(f.Gears),
    era: g?.era ?? ERA(f.Era),
    especialista: g?.especialista ?? (f["Mod shop"] && f["Mod shop"] !== "None" ? ESPECIALISTA[f["Mod shop"]] ?? f["Mod shop"] : null),
    stats,
    road,
    off,
    // as duas fontes divergem na nota fora de estrada: mostramos as duas
    ...(offAlt ? { offAlt } : {}),
    fonteStats: "GTATracker",
    noJogo: noJogo || !!g || naWiki,
  });
}

// ---------- GTABase: modelos que o GTATracker não tem e todos os Standouts ----------
const idsUsados = new Set(veiculos.map((v) => v.id));
for (const g of fichasGtab) {
  if (usadosGtab.has(g.origem)) continue;
  let id = slugify(g.nome);
  while (idsUsados.has(id)) id += "-2";
  idsUsados.add(id);
  veiculos.push({ ...g, id, fonteStats: g.stats ? "GTABase" : null, noJogo: true });
}

// ---------- GTA Wiki: modelos confirmados que nenhuma das duas fontes de fichas trouxe (só nome e classe) ----------
const CLASSE_WIKI = {
  Sedans: "Sedã", "Muscle Cars": "Muscle", SUVs: "SUV", Coupes: "Cupê", Pickups: "Picape", Vans: "Van", "Sports Cars": "Esportivo",
  Supercars: "Superesportivo", "Off-Road Vehicles": "Off-road", Trucks: "Comercial", "Utility Vehicles": "Utilitário",
  "Military Vehicles": "Militar", "Emergency Vehicles": "Emergência", "Industrial Vehicles": "Industrial", "Transport Vehicles": "Serviço",
};
const CLASSE_WIKI_GRUPO = { Bikes: "Moto", Watercraft: "Barco", Aircraft: "Aeronave" };
const modelosConhecidos = new Set();
for (const v of veiculos) {
  if (v.standout) continue;
  modelosConhecidos.add(chave(v.nome));
  modelosConhecidos.add(chave(v.nome.split(" ").slice(1).join(" ")));
  if (v.fabricante && v.nome.startsWith(v.fabricante)) modelosConhecidos.add(chave(v.nome.slice(v.fabricante.length)));
}
let daWiki = 0;
for (const [grupo, sub, nome] of wiki) {
  if (grupo === "Other Vehicles") continue; // trens, reboques, boia inflável...
  const k = chave(nome);
  if (modelosConhecidos.has(k)) continue;
  modelosConhecidos.add(k);
  let id = slugify(nome);
  while (idsUsados.has(id)) id += "-2";
  idsUsados.add(id);
  veiculos.push({ id, nome: corrigirNome(nome), classe: CLASSE_WIKI[sub] ?? CLASSE_WIKI_GRUPO[grupo] ?? null, standout: false, noJogo: true });
  daWiki++;
}
console.log(`modelos só da GTA Wiki (sem ficha): ${daWiki}`);

// ponto no nosso mapa (Map Genie) pelo nome; Standouts sem ponto ficam só com a região
for (const v of veiculos) {
  const semMarca = chave((v.fabricante && v.nome.startsWith(v.fabricante) ? v.nome.slice(v.fabricante.length) : v.nome).replace(/\(police\)/i, ""));
  let p = doMapa.get(chave(v.nome));
  if (!p || ligados.has(p.id)) p = doMapaSemMarca.get(semMarca) ?? p;
  if (p && ligados.has(p.id) && !doMapa.get(chave(v.nome))) p = null;
  if (p) ligados.add(p.id);
  if (p) {
    v.pontoId = p.id;
    v.mapa = p.slug;
    v.regiao = p.bairro ?? p.regiao ?? v.regiao ?? null;
  }
  delete v.origem;
}
const ordem = (v) => [v.standout ? 1 : 0, v.classe ?? "", v.nome];
veiculos.sort((a, b) => {
  const [x, y] = [ordem(a), ordem(b)];
  return x[0] - y[0] || x[1].localeCompare(y[1]) || x[2].localeCompare(y[2]);
});

const FONTE =
  "Atributos (0 a 10): GTATracker.gg (uso autorizado) e GTABase.com (uso autorizado, com crédito). Fichas, Standouts, conjuntos, valores e região: GTABase.com. Pontos no mapa: Map Genie (uso autorizado). Modelos conferidos na GTA Wiki (CC BY-SA). Números não verificados por nós.";
// tira campos vazios
const enxuto = (o) => Object.fromEntries(Object.entries(o).filter(([, x]) => x !== null && x !== undefined && x !== ""));
await writeFile(new URL("data/veiculos.json", raiz), JSON.stringify({ _fonte: FONTE, veiculos: veiculos.map(enxuto) }, null, 0) + "\n");

const compacto = veiculos.map((v) =>
  enxuto({
    id: v.id,
    n: v.nome,
    f: v.fabricante,
    c: v.classe ?? "Outros",
    s: v.standout ? 1 : null,
    cj: v.conjunto,
    m: v.standout ? v.modelo : null,
    v: v.venda,
    r: v.registro,
    rg: v.registravel === false ? 0 : null,
    a: v.regiao,
    p: v.mapa,
    w: v.listaRandy ? 1 : null,
    i: v.inspiracao,
    l: v.lugares,
    t: v.tracao,
  }),
);
await writeFile(new URL("public/data/veiculos.json", raiz), JSON.stringify({ _fonte: FONTE, veiculos: compacto }));

const comStats = veiculos.filter((v) => v.stats);
console.log(`${veiculos.length} veículos (${veiculos.filter((v) => !v.standout).length} modelos, ${veiculos.filter((v) => v.standout).length} Standouts)`);
console.log(`com atributos: ${comStats.length} (${comStats.filter((v) => !v.standout).length} modelos, ${comStats.filter((v) => v.standout).length} Standouts)`);
console.log(`Standouts no nosso mapa: ${veiculos.filter((v) => v.standout && v.mapa).length}; sem ponto: ${veiculos.filter((v) => v.standout && !v.mapa).length}`);
console.log(`modelos do GTATracker deixados de fora (sem confirmação no jogo): ${fora.length}${fora.length ? ": " + fora.join(", ") : ""}`);
if (diferencas.length) console.log(`divergências GTATracker x GTABase (${diferencas.length}):\n  ${diferencas.join("\n  ")}`);
const previaIds = new Set(previa.veiculos.map((v) => v.slug));
const faltando = [...previaIds].filter((id) => !veiculos.some((v) => v.id === id));
if (faltando.length) console.log("ATENÇÃO: ids antigos da Oficina sumiram:", faltando.join(", "));
