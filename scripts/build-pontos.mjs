// Converte data/fontes/gtadb-landmarks.json no modelo da Rota Leonida.
//
// Saídas:
//   data/pontos.json            modelo completo (usado nas páginas estáticas)
//   public/data/pontos.min.json formato compacto (carregado pelo mapa no navegador)
//
// Formato de origem (gtadb, CC BY 4.0):
//   "L1": ["Nome no jogo, [rua,] [bairro,] região", [x, y], [w, h] foto do jogo,
//          "Lugar real, endereço", [lat, lng], [w, h] foto real, [tags], hash, [timestamps]]
import { existsSync } from "node:fs";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { jogoParaLngLat } from "./coords.mjs";
import { area, dentro } from "./geo.mjs";
import { corrigirNome } from "./correcoes-veiculos.mjs";

const raiz = new URL("../", import.meta.url);
const ler = async (p) => JSON.parse(await readFile(new URL(p, raiz), "utf8"));

const fonte = await ler("data/fontes/gtadb-landmarks.json");
const grupos = await ler("data/categorias.json");
// Lista plana de categorias (folhas), com o grupo de cada uma
const categorias = grupos.flatMap((g) => g.categorias.map((c) => ({ ...c, grupo: g.id })));
// O nome do LUGAR REAL descreve o prédio da Flórida, não a função no jogo. Ele só pode
// classificar categorias "físicas"; as de jogabilidade exigem tag de jogo ou o nome no jogo.
const correcoes = await ler("data/correcoes-categorias.json");
const GRUPOS_PELO_NOME_REAL = new Set(["lugares", "transporte", "publico", "diversao", "hospedagem"]);
// Polígonos das áreas (gtadb, CC BY 4.0): menores primeiro, para pegar a área mais específica
const regioes = (await ler("data/fontes/gtadb-regions.json"))
  .filter((r) => r.county)
  .sort((a, b) => area(a.points) - area(b.points));
const areaDoPonto = (x, y) => regioes.find((r) => dentro(x, y, r.points)) ?? null;

const FONTE = {
  id: "gtadb",
  nome: "GTA VI Mapping Community / gtadb.org",
  licenca: "CC BY 4.0",
  url: "https://map.gtadb.org",
};

const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " e ")
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;

function separarNome(texto) {
  const partes = texto.split(", ").map((p) => p.trim());
  const regiao = partes.length > 1 ? partes.pop() : "";
  const nome = partes.shift() ?? "";
  const bairro = partes.length ? partes.pop() : null;
  const rua = partes.length ? partes.join(", ") : null;
  const limpo = nome.replace(/^"|"$/g, "");
  return {
    nome: limpo === "" || /^\?(\s|$)/.test(limpo) ? null : limpo,
    rua,
    bairro: bairro || null,
    regiao: regiao || null,
  };
}

function separarLugarReal(texto, coords) {
  if (!texto) return null;
  const partes = texto.split(", ");
  // Primeiro trecho é nome se não começar com número (endereço) nem for um Plus Code.
  const primeiro = partes[0];
  const ehEndereco = /^\d/.test(primeiro) || /^[A-Z0-9]{4}\+/.test(primeiro);
  const nome = ehEndereco ? null : primeiro;
  const endereco = (ehEndereco ? partes : partes.slice(1)).join(", ") || null;
  const [lat, lng] = coords ?? [];
  return {
    nome,
    endereco,
    lat: typeof lat === "number" ? round(lat, 6) : null,
    lng: typeof lng === "number" ? round(lng, 6) : null,
  };
}

// Casa palavras inteiras; vence a expressão mais longa ("police station" > "station").
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const regras = categorias.flatMap((c) =>
  c.palavras.map((p) => ({ cat: c.id, grupo: c.grupo, tam: p.trim().length, re: new RegExp(`(^|[^a-z0-9])${escapar(p.trim().toLowerCase())}($|[^a-z0-9])`) })),
);
function porPalavra(texto, soFisicas = false) {
  if (!texto || texto === "?") return null;
  const t = texto.toLowerCase();
  let melhor = null;
  for (const r of regras) {
    if (soFisicas && !GRUPOS_PELO_NOME_REAL.has(r.grupo)) continue;
    if ((!melhor || r.tam > melhor.tam) && r.re.test(t)) melhor = r;
  }
  return melhor?.cat ?? null;
}

function classificar(tags, nomeJogo, nomeReal) {
  // 1) tags de jogo do gtadb (#guns, #bank...) 2) nome no jogo 3) tags gerais do gtadb
  // 4) nome do lugar real, só para categorias físicas
  for (const c of categorias) if (c.tags.some((t) => t.startsWith("#") && tags.includes(t))) return c.id;
  const pelonome = porPalavra(nomeJogo);
  if (pelonome) return pelonome;
  for (const c of categorias) if (c.tags.some((t) => !t.startsWith("#") && tags.includes(t))) return c.id;
  return porPalavra(nomeReal, true) ?? "edificios";
}

const temFoto = (dim) => Array.isArray(dim) && dim[0] > 0;

const pontos = [];
const slugsUsados = new Map();

const ids = Object.keys(fonte).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
for (const chave of ids) {
  const [nomeCompleto, [x, y], fotoJogo, real, realCoords, fotoReal, tags, , tempos] = fonte[chave];
  const separado = separarNome(nomeCompleto);
  const { nome, rua } = separado;
  const poligono = areaDoPonto(x, y);
  // Sem região no nome? usa a cidade/área do polígono onde o ponto cai
  const regiao = separado.regiao ?? poligono?.municipality ?? poligono?.name ?? null;
  const bairro = separado.bairro;
  const condado = poligono?.county ?? null;
  const lugarReal = separarLugarReal(real, realCoords);
  const categoria = (nome && correcoes[nome]) || classificar(tags, nome, lugarReal?.nome);

  const local = bairro || regiao || "leonida";
  let base = nome ? slugify(`${nome}-${local}`) : slugify(`edificio-${local}-${chave}`);
  if (!base) base = slugify(`ponto-${chave}`);
  const n = (slugsUsados.get(base) ?? 0) + 1;
  slugsUsados.set(base, n);
  const slug = n === 1 ? base : `${base}-${n}`;

  const fotos = [];
  if (temFoto(fotoJogo)) fotos.push({ tipo: "jogo", arquivo: `${chave},ig`, largura: fotoJogo[0], altura: fotoJogo[1], fonte: FONTE.id });
  if (temFoto(fotoReal)) fotos.push({ tipo: "real", arquivo: `${chave},rl`, largura: fotoReal[0], altura: fotoReal[1], fonte: FONTE.id });

  pontos.push({
    id: `gtadb-${chave}`,
    origemId: chave,
    slug,
    nome,
    rua,
    bairro,
    regiao,
    condado,
    area: poligono?.name ?? null,
    categoria,
    camada: "leonida",
    coords: { x: round(x, 2), y: round(y, 2) },
    lngLat: jogoParaLngLat(x, y),
    lugarReal,
    status: {
      interior: tags.includes("enterable"),
      demolido: tags.includes("demolished"),
      fechado: tags.includes("closed"),
      naoConfirmado: tags.includes("unconfirmed") || tags.includes("//may-not-exist"),
    },
    descricao: null,
    fotos,
    capitulo: null,
    spoiler: 0,
    premium: false,
    temPagina: Boolean(nome),
    fonte: FONTE.id,
    atualizadoEm: Array.isArray(tempos) && tempos[0] ? new Date(tempos[0] * 1000).toISOString() : null,
  });
}

// ---- Veículos e armas raras do Map Genie (com autorização) ----
// Só entram se data/mapgenie/itens.json existir (gerado por scripts/importar-mapgenie.mjs).
const ROTULOS = {
  Access: "Acesso", Security: "Alarme", Tracker: "Rastreador", Type: "Tipo", Era: "Época",
  "Body Condition": "Lataria", Seats: "Lugares", Specialist: "Especialista", Storage: "Espaço de carga",
  "Sell Value": "Valor de venda", "Cost to Register": "Custo de registro", Price: "Preço", Collection: "Coleção",
  Towable: "Rebocável", Challenge: "Desafio", "Par Time": "Tempo-alvo", "Take Value": "Valor do roubo",
  Features: "Tem no local", "Race Number": "Corrida nº", Reward: "Prêmio", "Max Payout": "Prêmio máximo",
  Laps: "Voltas", Racers: "Corredores", "Buy In": "Inscrição", Rating: "Classificação", "Rental Car": "Aluguel do carro",
  "Vehicle Rental": "Aluguel do veículo", Medals: "Medalhas", Cost: "Custo", Class: "Classe", "Parking Spots": "Vagas",
  Book: "Livro", Treasure: "Tesouros", Treasures: "Tesouros", Vehicle: "Veículo", Waiver: "Taxa",
  "Track Marshal": "Fiscal da pista", "Time to beat": "Tempo a bater", Specialty: "Especialidade",
};
const VALORES = {
  Unlocked: "Destrancado", Locked: "Trancado", "Key Cloner": "Clonador de chave",
  None: "Nenhum", Alarmed: "Com alarme", Deactivated: "Desativado",
  Advanced: "Avançado", Standard: "Padrão", Tracker: "Sim",
  Pickup: "Picape", Super: "Superesportivo", Sedan: "Sedã", Coupe: "Cupê", "Off-Road": "Off-road",
  Riverboat: "Barco de rio", Motorcycle: "Moto", Boat: "Barco", Truck: "Caminhão", Sports: "Esportivo",
  Top: "Excelente", Good: "Boa", Average: "Média", Poor: "Ruim", Scrap: "Sucata",
  Luxury: "Luxo", "Dirt Bikes": "Motos de trilha", Lowriders: "Lowriders",
  Yes: "Sim", Low: "Baixa", Medium: "Média", High: "Alta", "Time Trial": "Contra o relógio", Individual: "Individual",
  "Dirt Track": "Pista de terra", Supercars: "Superesportivos", "Stunt Run": "Percurso de acrobacias",
  Superbikes: "Superbikes", "Demolition Race": "Corrida de demolição", Oval: "Oval", "Street Race": "Corrida de rua",
  "Requires Partner": "Precisa de parceiro",
};
// listas "- ATM - Changing Room" -> "Caixa eletrônico · Provador"
const ITENS_LISTA = { ATM: "Caixa eletrônico", "Changing Room": "Provador", "Arcade Cabinet": "Fliperama", Gold: "Ouro", Silver: "Prata", Bronze: "Bronze" };
const traduzirLista = (v) =>
  v.startsWith("- ")
    ? v.slice(2).split(/\s+-\s+/).map((x) => x.replace(/^([^:]+)(:.*)?$/, (_, a, b = "") => (ITENS_LISTA[a.trim()] ?? a.trim()) + b)).join(" · ")
    : v;
const traduzirEra = (v) =>
  v.replace(/^(\d{4})s\s+/, "Anos $1 · ")
    .replace(/Current$/, "atual").replace(/Modern$/, "moderno").replace(/Restored$/, "restaurado")
    .replace(/Antique$/, "antigo").replace(/Classic$/, "clássico");
const ORDEM = ["Collection", "Towable", "Challenge", "Par Time", "Security", "Take Value", "Features", "Race Number", "Buy In", "Rental Car", "Vehicle Rental", "Rating", "Max Payout", "Reward", "Laps", "Racers", "Medals", "Cost", "Class", "Parking Spots", "Book", "Treasure", "Treasures", "Vehicle", "Waiver", "Track Marshal", "Time to beat", "Specialty", "Access", "Security", "Tracker", "Sell Value", "Cost to Register", "Price", "Type", "Era", "Body Condition", "Seats", "Storage", "Specialist"];

const raros = {};
const arqMG = new URL("data/mapgenie/itens.json", raiz);
let itensMG = [];
try {
  itensMG = JSON.parse(await readFile(arqMG, "utf8"));
} catch {
  /* sem dados do Map Genie: categorias ficam vazias */
}
let traducoesMG = {};
try {
  traducoesMG = JSON.parse(await readFile(new URL("data/mapgenie/traducoes.json", raiz), "utf8"));
} catch {}
// nomes traduzidos (só a parte genérica; nomes próprios ficam como no jogo)
let nomesMG = {};
try {
  nomesMG = JSON.parse(await readFile(new URL("data/mapgenie/nomes.json", raiz), "utf8"));
} catch {}
let camposPT = {};
try {
  camposPT = JSON.parse(await readFile(new URL("data/mapgenie/campos-pt.json", raiz), "utf8"));
} catch {}
const NOMES_FIXOS = { ATM: "Caixa eletrônico", "ATM (Towable)": "Caixa eletrônico (rebocável)" };
const nomeMG = (it) => nomesMG[it.id] ?? NOMES_FIXOS[it.titulo] ?? it.titulo;
// Variantes de armas (data/armas-variantes.json, GTABase + Map Genie): corrigem nome e local
// mostrados no cartão ("nomeMapa"/"ondeMapa") sem mudar o slug, que vem do nome do Map Genie.
const dadosVariantes = await ler("data/armas-variantes.json");
const varPorMG = new Map(dadosVariantes.variantes.filter((v) => v.mg).map((v) => [v.mg, v]));
const nomeExibido = (it) => varPorMG.get(it.id)?.nomeMapa ?? nomeMG(it);
const ondeMG = (it) => varPorMG.get(it.id)?.ondeMapa ?? traducoesMG[it.id] ?? null;
const GRUPO_DA_CATEGORIA = Object.fromEntries(categorias.map((c) => [c.id, c.grupo]));
for (const it of itensMG) {
  if (it.categoria === "lojas-armas") continue; // tratadas abaixo
  const { x, y } = it.coords;
  const poligono = areaDoPonto(x, y);
  const base = slugify(`${nomeMG(it)}-${poligono?.name ?? poligono?.municipality ?? "leonida"}`);
  const n = (slugsUsados.get(base) ?? 0) + 1;
  slugsUsados.set(base, n);
  pontos.push({
    id: it.id,
    origemId: it.id,
    slug: n === 1 ? base : `${base}-${n}`,
    // slug vem do nome original (links estáveis); o nome exibido leva as correções de grafia
    nome: corrigirNome(nomeExibido(it)),
    rua: null,
    bairro: poligono && poligono.name !== poligono.municipality ? poligono.name : null,
    regiao: poligono?.municipality ?? poligono?.name ?? null,
    condado: poligono?.county ?? null,
    area: poligono?.name ?? null,
    categoria: it.categoria,
    camada: it.categoria === "easter-eggs" ? "easter-eggs" : it.categoria === "armas-unicas" || GRUPO_DA_CATEGORIA[it.categoria] === "colecionaveis" ? "colecionaveis" : GRUPO_DA_CATEGORIA[it.categoria] === "raros" ? "veiculos" : "leonida",
    coords: { x, y },
    lngLat: jogoParaLngLat(x, y),
    lugarReal: null,
    status: { interior: false, demolido: false, fechado: false, naoConfirmado: false },
    descricao: corrigirNome(ondeMG(it)) || null,
    fotos: [],
    capitulo: null,
    spoiler: 0,
    premium: false,
    temPagina: false,
    fonte: "mapgenie",
    atualizadoEm: null,
    ...(it.campos.Collection ? { subcategoria: it.campos.Collection } : {}),
  });
  const ficha = [...new Set(ORDEM)].filter((k) => it.campos[k]).map((k) => {
    const v = it.campos[k];
    const valor = k === "Era" ? traduzirEra(v) : VALORES[v] ?? camposPT[v] ?? traduzirLista(v);
    // "$2,475" -> "$2.475" (milhar com ponto, como no Brasil)
    const rotulo = k === "Security" && /^(Low|Medium|High)$/.test(v) ? "Segurança" : ROTULOS[k];
    return [rotulo, valor.replace(/\$+([\d,]+)/g, (_, n) => "$" + n.replace(/,/g, "."))];
  });
  // fotos baixadas por scripts/baixar-fotos-raros.py (public/midia/r/{id}-{n}.webp)
  let nFotos = 0;
  while (existsSync(new URL(`public/midia/r/${it.id}-${nFotos + 1}.webp`, raiz))) nFotos++;
  raros[it.id] = {
    onde: corrigirNome(ondeMG(it)) || null,
    ficha,
    link: it.link,
    ...(nFotos ? { fotos: nFotos } : {}),
  };
}

// ---- Containers e caixas SCOOP (GTABase, uso autorizado) ----
// data/gtabase/scoop-bruto.json: pontos do mapa da GTABase (coordenadas do jogo, mesmas do gtadb).
// data/gtabase/scoop.json: tradução, tipo, conteúdo achado pela comunidade e valor citado.
// Fotos em public/midia/r/rv-sc-{id}-1.webp (mesmo esquema das fichas de raros).
{
  let bruto = [];
  let trad = [];
  try {
    bruto = JSON.parse(await readFile(new URL("data/gtabase/scoop-bruto.json", raiz), "utf8"));
    trad = JSON.parse(await readFile(new URL("data/gtabase/scoop.json", raiz), "utf8")).itens;
  } catch {
    /* sem dados da GTABase */
  }
  const tPorId = new Map(trad.map((t) => [t.id, t]));
  const nomeVeic = new Map((await ler("data/veiculos.json")).veiculos.map((v) => [v.id, v]));
  const pontoMG = new Map(pontos.filter((p) => p.id.startsWith("rv-")).map((p) => [p.id, p]));
  const dolar = (n) => "$" + n.toLocaleString("pt-BR");
  let n = 0;
  for (const b of bruto) {
    const t = tPorId.get(b.id);
    if (!t) continue;
    const categoria = t.tipo === "caixa" ? "caixas-scoop" : "containers-scoop";
    const id = `rv-sc-${b.id}`;
    const { x, y } = b;
    const poligono = areaDoPonto(x, y);
    const base = slugify(`${t.tipo === "caixa" ? "caixa-scoop" : "container-scoop"}-${poligono?.name ?? poligono?.municipality ?? "leonida"}`);
    const k = (slugsUsados.get(base) ?? 0) + 1;
    slugsUsados.set(base, k);
    pontos.push({
      id, origemId: id, slug: k === 1 ? base : `${base}-${k}`, nome: t.nome, rua: null,
      bairro: poligono && poligono.name !== poligono.municipality ? poligono.name : null,
      regiao: poligono?.municipality ?? poligono?.name ?? null, condado: poligono?.county ?? null,
      area: poligono?.name ?? null, categoria, camada: "leonida",
      coords: { x, y }, lngLat: jogoParaLngLat(x, y), lugarReal: null,
      status: { interior: false, demolido: false, fechado: false, naoConfirmado: false },
      descricao: t.descricao, fotos: [], capitulo: categoria === "containers-scoop" ? 3 : null, spoiler: 0,
      premium: false, temPagina: false, fonte: "gtabase", atualizadoEm: null,
    });
    const ficha = [];
    ficha.push(["Como abrir", categoria === "containers-scoop" ? "Cut-Off Tool (alicate liberado no capítulo 3)" : "Quebrar a caixa (sem ferramenta)"]);
    if (t.conteudo?.length) ficha.push([t.aleatorio ? "Já acharam dentro" : "Dentro", t.conteudo.join(", ")]);
    else if (t.aleatorio) ficha.push(["Dentro", "Conteúdo aleatório"]);
    const v = t.veiculo ? nomeVeic.get(t.veiculo) : null;
    if (v) {
      ficha.push(["Veículo", v.nome]);
      if (v.venda) ficha.push(["Venda do veículo", dolar(v.venda)]);
    }
    if (t.arma && pontoMG.get(t.arma)) ficha.push(["Arma", pontoMG.get(t.arma).nome]);
    if (t.valor) ficha.push(["Valor citado", `até ${dolar(t.valor)}`]);
    if (b.shot_by) ficha.push(["Foto", `${b.shot_by} (GTABase)`]);
    const temFoto = existsSync(new URL(`public/midia/r/${id}-1.webp`, raiz));
    raros[id] = {
      onde: t.descricao,
      ficha,
      link: `https://www.gtabase.com/gta-6/map/?feature=scoop-container`,
      fonte: "gtabase",
      ...(temFoto ? { fotos: 1 } : {}),
    };
    n++;
  }
  if (bruto.length) console.log(`GTABase SCOOP: ${n} de ${bruto.length} pontos`);
}

// ---- Lojas de armas: estoque, serviços e armas exclusivas vendidas em cada uma ----
// A loja do Map Genie é ligada ao nosso ponto de loja de armas/penhores mais próximo
// (até 90 unidades); sem ponto por perto, vira um ponto novo na categoria "armas".
const ESTOQUE = {
  "Everyday - Standard": "Comum (padrão)",
  "Everyday - Limited": "Comum (limitado)",
  "Premium - Expanded": "Premium (ampliado)",
  Hunting: "Caça",
  "Pawn - Standard": "Penhor (padrão)",
};
const SERVICOS = {
  "Changing Room": "Provador",
  "Weapon Locker": "Armário de armas",
  "Fishing License": "Licença de pesca",
  ATM: "Caixa eletrônico",
};
const lojas = {};
const normal = (t) => (t ?? "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, " ").replace(/\b(the|and|e|na|a venda)\b/g, " ").trim();
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const lojasMG = itensMG.filter((it) => it.categoria === "lojas-armas");
const pontosLoja = pontos.filter((p) => p.categoria === "armas" || p.categoria === "penhores");
const lojaPorMG = new Map();
for (const it of lojasMG) {
  let alvo = null;
  let melhor = 90;
  for (const p of pontosLoja) {
    const d = dist(p.coords, it.coords);
    if (d < melhor && !Object.values(lojas).some((l) => l.ponto === p.id)) {
      melhor = d;
      alvo = p;
    }
  }
  if (!alvo) {
    const { x, y } = it.coords;
    const poligono = areaDoPonto(x, y);
    const base = slugify(`${it.titulo}-${poligono?.name ?? poligono?.municipality ?? "leonida"}`);
    const n = (slugsUsados.get(base) ?? 0) + 1;
    slugsUsados.set(base, n);
    alvo = {
      id: it.id, origemId: it.id, slug: n === 1 ? base : `${base}-${n}`, nome: it.titulo, rua: null,
      bairro: poligono && poligono.name !== poligono.municipality ? poligono.name : null,
      regiao: poligono?.municipality ?? poligono?.name ?? null, condado: poligono?.county ?? null,
      area: poligono?.name ?? null, categoria: "armas", camada: "veiculos",
      coords: { x, y }, lngLat: jogoParaLngLat(x, y), lugarReal: null,
      status: { interior: true, demolido: false, fechado: false, naoConfirmado: false },
      descricao: null, fotos: [], capitulo: null, spoiler: 0, premium: false, temPagina: false,
      fonte: "mapgenie", atualizadoEm: null,
    };
    pontos.push(alvo);
  }
  const servicos = (it.campos.Features ?? "").split(/\s*-\s+/).map((x) => x.trim()).filter(Boolean);
  const nomeLoja = it.titulo.replace(/\s+-\s+.*$/, "");
  // ponto do gtadb sem nome ou com nome genérico ("Ammu Nation"): usa o nome da loja no jogo (o slug não muda)
  if (!alvo.nome || /^ammu[ -]nation$/i.test(alvo.nome)) alvo.nome = nomeLoja;
  lojas[alvo.id] = {
    ponto: alvo.id,
    nome: nomeLoja,
    estoque: ESTOQUE[it.campos.Inventory] ?? it.campos.Inventory ?? null,
    servicos: servicos.map((x) => SERVICOS[x] ?? x),
    exclusivas: [],
    link: it.link,
  };
  lojaPorMG.set(it.id, { it, alvo });
}
// armas exclusivas com preço = vendidas numa loja; liga pelo nome da loja, senão pela distância
for (const it of itensMG.filter((x) => x.categoria === "armas-unicas" && x.campos.Price)) {
  const onde = normal(it.campos.Location);
  let escolhida = null;
  let melhor = Infinity;
  for (const { it: loja, alvo } of lojaPorMG.values()) {
    const nomeLoja = normal(loja.titulo.replace(/\s+-\s+.*$/, ""));
    const casaNome = onde && (onde.includes(nomeLoja) || nomeLoja.includes(onde) || nomeLoja.split(" ")[0] === onde.split(" ")[0]);
    const d = dist(loja.coords, it.coords) - (casaNome ? 10000 : 0);
    if (d < melhor) {
      melhor = d;
      escolhida = alvo;
    }
  }
  if (!escolhida || melhor > 300) continue; // longe demais e sem nome parecido: não liga
  const p = pontos.find((x) => x.id === it.id);
  lojas[escolhida.id].exclusivas.push({
    id: it.id,
    nome: nomeExibido(it),
    slug: p?.slug ?? null,
    preco: (it.campos.Price ?? "").replace(/\$([\d,]+)/g, (_, n) => "$" + n.replace(/,/g, ".")),
  });
}
for (const l of Object.values(lojas)) l.exclusivas.sort((a, b) => a.nome.localeCompare(b.nome));

// ---- Lojas de roupa, salões e estúdios do GTAFits (uso autorizado) ----
// Liga cada loja deles ao nosso ponto da mesma categoria a até 40 unidades; sem ponto, cria um.
let lojasGF = [];
let pecasGF = [];
try {
  lojasGF = JSON.parse(await readFile(new URL("data/gtafits/lojas.json", raiz), "utf8"));
  pecasGF = JSON.parse(await readFile(new URL("data/gtafits/pecas.json", raiz), "utf8"));
} catch {
  /* sem dados do GTAFits */
}
const lojaGFParaPonto = [];
const pontoDaLojaGF = [];
const usadosGF = new Set();
for (const l of lojasGF) {
  let alvo = null;
  let melhor = 40;
  for (const p of pontos) {
    if (p.categoria !== l.categoria || usadosGF.has(p.id)) continue;
    const d = Math.hypot(p.coords.x - l.coords.x, p.coords.y - l.coords.y);
    if (d < melhor) {
      melhor = d;
      alvo = p;
    }
  }
  if (!alvo) {
    const { x, y } = l.coords;
    const poligono = areaDoPonto(x, y);
    const base = slugify(`${l.nome}-${poligono?.name ?? poligono?.municipality ?? "leonida"}`);
    const n = (slugsUsados.get(base) ?? 0) + 1;
    slugsUsados.set(base, n);
    alvo = {
      id: l.id, origemId: l.id, slug: n === 1 ? base : `${base}-${n}`, nome: l.nome.replace(/\s+-\s+.*$/, ""), rua: null,
      bairro: poligono && poligono.name !== poligono.municipality ? poligono.name : null,
      regiao: poligono?.municipality ?? poligono?.name ?? null, condado: poligono?.county ?? null,
      area: poligono?.name ?? null, categoria: l.categoria, camada: "leonida",
      coords: { x, y }, lngLat: jogoParaLngLat(x, y), lugarReal: null,
      status: { interior: true, demolido: false, fechado: false, naoConfirmado: false },
      descricao: null, fotos: [], capitulo: null, spoiler: 0, premium: false, temPagina: false,
      fonte: "gtafits", atualizadoEm: null,
    };
    pontos.push(alvo);
  }
  usadosGF.add(alvo.id);
  lojaGFParaPonto.push(alvo.origemId);
  pontoDaLojaGF.push(alvo);
}
if (lojasGF.length) {
  // pecas: [nome, tipo, personagem (J/L/null), slug, foto, preço]; lojas: id do ponto -> { nome, estilo, pecas: [índices] }
  const P = { J: "Jason", L: "Lucia" };
  const lojasSaida = {};
  lojasGF.forEach((l, i) => {
    const p = pontoDaLojaGF[i];
    // slug e bairro do ponto no mapa: usados pelo montador de outfit (rota e lista de lojas)
    lojasSaida[lojaGFParaPonto[i]] = { nome: l.nome, estilo: l.estilo, pecas: [], slug: p.slug, onde: p.bairro ?? p.regiao ?? null };
  });
  pecasGF.forEach((p, j) => p.lojas.forEach((i) => lojasSaida[lojaGFParaPonto[i]]?.pecas.push(j)));
  // Preços e imagens (opcionais): data/gtafits/precos.json e public/pecas/*.webp, via importar-gtafits-extras.mjs
  let precos = {};
  try {
    precos = JSON.parse(await readFile(new URL("data/gtafits/precos.json", raiz), "utf8"));
  } catch {
    /* ainda sem preços */
  }
  let fotos = new Set();
  try {
    fotos = new Set((await readdir(new URL("public/pecas/", raiz))).map((f) => f.replace(/\.webp$/, "")));
  } catch {
    /* ainda sem imagens */
  }
  // [nome, tipo, personagem, slug, imagem (nome do arquivo em /pecas, sem .webp) | null, preço | null, grupo (tag do GTAFits)]
  const pecasSaida = pecasGF.map((p) => {
    const foto = p.img ? p.img.replace(":", "-") : null;
    const vals = (precos[p.slug] ?? []).filter((v) => typeof v === "number" && v > 0);
    return [p.nome, p.tipo, p.personagem ? p.personagem[0] : null, p.slug, foto && fotos.has(foto) ? foto : null, vals.length ? Math.min(...vals) : null, p.grupo];
  });
  await writeFile(new URL("public/data/pecas.json", raiz), JSON.stringify({ pecas: pecasSaida, lojas: lojasSaida, personagens: P }));
  const novos = pontos.filter((p) => p.fonte === "gtafits").length;
  console.log(`GTAFits: ${lojasGF.length} lojas (${lojasGF.length - novos} ligadas a pontos existentes, ${novos} novas), ${pecasGF.length} peças`);
}

if (itensMG.length) {
  // chave = id usado no navegador (origemId, o mesmo de pontos.min.json)
  const origem = Object.fromEntries(pontos.map((p) => [p.id, p.origemId]));
  await writeFile(
    new URL("public/data/lojas.json", raiz),
    JSON.stringify(Object.fromEntries(Object.entries(lojas).map(([k, v]) => [origem[k] ?? k, { ...v, ponto: undefined }]))),
  );
  await mkdir(new URL("public/data/", raiz), { recursive: true });
  // Código do cofre (data/codigos.json, campo "ponto") vai para o topo da ficha do ponto no mapa
  const codigos = JSON.parse(await readFile(new URL("data/codigos.json", raiz), "utf8")).codigos;
  for (const c of codigos) if (c.ponto && raros[c.ponto]) raros[c.ponto].ficha = [["Código", c.codigo], ...raros[c.ponto].ficha.filter(([k]) => k !== "Código")];
  await writeFile(new URL("public/data/raros.json", raiz), JSON.stringify(raros));
  // Variantes únicas para o Arsenal: as do GTABase (data/armas-variantes.json), ligadas ao ponto do
  // Map Genie quando existe (local, foto e slug), mais os pontos do Map Genie que não estão na lista.
  const dinheiro = (n) => (n ? "$" + n.toLocaleString("de-DE") : null);
  const pontoDe = new Map(pontos.filter((p) => p.categoria === "armas-unicas").map((p) => [p.id, p]));
  const comPonto = new Set();
  const variantes = dadosVariantes.variantes.map((v) => {
    const p = v.mg ? pontoDe.get(v.mg) : null;
    if (p) comPonto.add(p.id);
    return {
      id: p ? p.id : v.id,
      nome: p ? p.nome : v.nome,
      slug: p?.slug ?? null,
      base: v.base,
      obter: v.obter,
      ...(v.perdivel ? { perdivel: true } : {}),
      ...(v.identificacao ? { identificacao: v.identificacao } : {}),
      preco: (p && raros[p.id].ficha.find(([k]) => k === "Preço")?.[1]) || dinheiro(v.preco),
      ...(v.precoFontes?.length === 1 ? { precoFonteUnica: true } : {}),
      onde: (p && raros[p.id].onde) || v.comoObter || null,
      traduzido: Boolean((p && raros[p.id].onde) || v.comoObter),
      fotos: p ? raros[p.id].fotos ?? 0 : 0,
      ...(v.atributos ? { atributos: v.atributos } : {}),
    };
  });
  const armaPorMG = new Map((await ler("data/armas.json")).armas.filter((a) => a.mg).map((a) => [a.mg, a.id]));
  for (const p of pontoDe.values()) {
    if (comPonto.has(p.id)) continue;
    const r = raros[p.id];
    variantes.push({ id: p.id, nome: p.nome, slug: p.slug, base: armaPorMG.get(p.id) ?? null, obter: "mundo", preco: r.ficha.find(([k]) => k === "Preço")?.[1] ?? null, onde: r.onde, traduzido: Boolean(r.onde), fotos: r.fotos ?? 0 });
  }
  variantes.sort((a, b) => a.nome.localeCompare(b.nome));
  await writeFile(new URL("public/data/variantes.json", raiz), JSON.stringify(variantes));
  console.log(`Map Genie: ${itensMG.length} itens (${Object.keys(traducoesMG).length} com tradução)`);
}

await writeFile(new URL("data/pontos.json", raiz), JSON.stringify(pontos));

// Formato compacto para o navegador (posições fixas, ver lib/pontos-cliente.ts)
const catIndex = Object.fromEntries(categorias.map((c, i) => [c.id, i]));
const flags = (p) =>
  (p.status.interior ? 1 : 0) |
  (p.status.demolido ? 2 : 0) |
  (p.status.fechado ? 4 : 0) |
  (p.status.naoConfirmado ? 8 : 0) |
  (p.temPagina ? 16 : 0) |
  (p.fotos.some((f) => f.tipo === "jogo") ? 32 : 0) |
  (p.fotos.some((f) => f.tipo === "real") ? 64 : 0) |
  (p.premium ? 128 : 0);
const compacto = {
  versao: 1,
  fonte: FONTE,
  pontos: pontos.map((p) => [
    p.origemId,
    p.slug,
    p.nome ?? "",
    p.bairro ?? "",
    p.regiao ?? "",
    catIndex[p.categoria],
    p.lngLat[0],
    p.lngLat[1],
    p.lugarReal?.nome ?? "",
    p.lugarReal?.endereco ?? "",
    flags(p),
    p.condado ?? "",
    // 13º campo opcional: coleção (cartas colecionáveis)
    ...(p.subcategoria ? [p.subcategoria] : []),
  ]),
};
await mkdir(new URL("public/data/", raiz), { recursive: true });
await writeFile(new URL("public/data/pontos.min.json", raiz), JSON.stringify(compacto));

// Resumo
const porCat = {};
const grupoDe = Object.fromEntries(categorias.map((c) => [c.id, c.grupo]));
for (const p of pontos) porCat[p.categoria] = (porCat[p.categoria] ?? 0) + 1;
console.log(`${pontos.length} pontos, ${pontos.filter((p) => p.temPagina).length} com página`);
console.table(porCat);
