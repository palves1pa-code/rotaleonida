// Importa roupas, cortes, tatuagens e as lojas onde são vendidos, a partir do arquivo de dados
// do GTAFits (uso autorizado; crédito e link para gtafits.com em todo lugar onde aparecem).
//
// Uso: node scripts/importar-gtafits.mjs itens.json areas.json
//   itens.json = resposta de gtafits.com/api/units?type=items&tags=true&sources=true&refs=true&lang=pt-BR
//   areas.json = resposta de .../sources?type=area&lang=pt-BR (nomes de bairros, usados para alinhar o mapa)
// O script não acessa o site deles. Saída (fora do git): data/gtafits/{lojas,pecas}.json
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { randomBytes } from "node:crypto";

const raiz = new URL("../", import.meta.url);
const [arqItens, arqAreas] = process.argv.slice(2);
if (!arqItens || !arqAreas) {
  console.error("Uso: node scripts/importar-gtafits.mjs itens.json areas.json");
  process.exit(1);
}
const dados = JSON.parse(await readFile(arqItens, "utf8"));
const areas = JSON.parse(await readFile(arqAreas, "utf8")).data;
const rotulos = JSON.parse(await readFile(new URL("public/data/rotulos.json", raiz), "utf8")).features;

// ---- 1. Alinhar o mapa deles ao nosso: transformação afim a partir dos nomes de bairro em comum ----
const MUNDO = 32768;
const lngLatParaJogo = ([lng, lat]) => {
  const u = (lng + 180) / 360;
  const v = (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
  return { x: u * MUNDO - MUNDO / 2, y: MUNDO / 2 - v * MUNDO };
};
const norm = (s) => (s ?? "").normalize("NFD").replace(/[^\w ]/g, "").toLowerCase().trim();
const nossos = new Map();
for (const f of rotulos) {
  for (const n of [f.properties.original, f.properties.nome]) if (n) nossos.set(norm(n), lngLatParaJogo(f.geometry.coordinates));
}
let pares = areas
  .filter((a) => !["sea", "bay", "water", "state", "county"].includes(a.category))
  .map((a) => ({ a, p: nossos.get(norm(a.name)) }))
  .filter((x) => x.p);

function resolver(M, b) {
  // eliminação de Gauss 3x3
  const A = M.map((l, i) => [...l, b[i]]);
  for (let i = 0; i < 3; i++) {
    const k = A.slice(i).reduce((m, l, j) => (Math.abs(l[i]) > Math.abs(A[m][i]) ? i + j : m), i);
    [A[i], A[k]] = [A[k], A[i]];
    for (let j = 0; j < 3; j++) if (j !== i) {
      const f = A[j][i] / A[i][i];
      for (let c = i; c < 4; c++) A[j][c] -= f * A[i][c];
    }
  }
  return A.map((l, i) => l[3] / l[i]);
}
function ajustar(ps) {
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bx = [0, 0, 0], by = [0, 0, 0];
  for (const { a, p } of ps) {
    const v = [a.lng, a.lat, 1];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) M[i][j] += v[i] * v[j];
      bx[i] += v[i] * p.x;
      by[i] += v[i] * p.y;
    }
  }
  return { x: resolver(M, bx), y: resolver(M, by) };
}
const aplicar = (T, lng, lat) => ({ x: T.x[0] * lng + T.x[1] * lat + T.x[2], y: T.y[0] * lng + T.y[1] * lat + T.y[2] });
let T = ajustar(pares);
for (let volta = 0; volta < 3; volta++) {
  const erros = pares.map(({ a, p }) => { const q = aplicar(T, a.lng, a.lat); return Math.hypot(q.x - p.x, q.y - p.y); });
  const mediana = [...erros].sort((a, b) => a - b)[Math.floor(erros.length / 2)];
  pares = pares.filter((_, i) => erros[i] <= Math.max(3 * mediana, 150));
  T = ajustar(pares);
}
const erros = pares.map(({ a, p }) => { const q = aplicar(T, a.lng, a.lat); return Math.hypot(q.x - p.x, q.y - p.y); }).sort((a, b) => a - b);
console.log(`alinhamento inicial: ${pares.length} bairros, erro mediano ${Math.round(erros[erros.length >> 1])} unidades`);

// Refinamento: lojas do GTAFits com o mesmo nome de um ponto nosso (gtadb) perto da posição inicial
const pontos = JSON.parse(await readFile(new URL("data/pontos.json", raiz), "utf8")).filter((p) => p.nome);
const palavras = (s) => new Set(norm(s).split(/\s+/).filter((w) => w.length > 3 && !["loja", "store", "shop", "salao", "salon", "tattoo", "tattoos", "beach", "ocean", "vice", "city", "key", "lento"].includes(w)));
for (let volta = 0; volta < 4; volta++) {
  const novos = [];
  for (const s of dados.refs.sources.filter((x) => x.type === "store")) {
    const q = aplicar(T, s.lng, s.lat);
    const base = s.name.split(" - ")[0];
    const ws = palavras(base);
    if (!ws.size) continue;
    let melhor = null, dist = volta === 0 ? 600 : 250;
    for (const p of pontos) {
      const d = Math.hypot(p.coords.x - q.x, p.coords.y - q.y);
      if (d >= dist) continue;
      const wp = palavras(p.nome);
      if ([...ws].every((w) => wp.has(w))) { melhor = p; dist = d; }
    }
    if (melhor) novos.push({ a: { lng: s.lng, lat: s.lat }, p: melhor.coords, nome: `${s.name} ~ ${melhor.nome}` });
  }
  if (novos.length < 6) break;
  T = ajustar(novos);
  const e = novos.map(({ a, p }) => { const q = aplicar(T, a.lng, a.lat); return Math.hypot(q.x - p.x, q.y - p.y); }).sort((a, b) => a - b);
  console.log(`refino ${volta + 1}: ${novos.length} lojas com nome igual, erro mediano ${Math.round(e[e.length >> 1])} unidades`);
  if (volta === 3) console.log(novos.slice(0, 12).map((n) => "  " + n.nome).join("\n"));
}

// ---- 2. Lojas ----
const CATEGORIA = {
  "Casual & Street": "roupas", Thrift: "roupas", Sportswear: "roupas", Footwear: "roupas", Swimwear: "roupas", Formal: "roupas",
  "Hair & Beauty": "barbearias", Tattoos: "tatuagem",
};
const ESTILO = {
  "Casual & Street": "Casual e streetwear", Thrift: "Brechó", Sportswear: "Esportiva", Footwear: "Calçados",
  Swimwear: "Moda praia", Formal: "Social", "Hair & Beauty": "Cabelo e beleza", Tattoos: "Tatuagem",
};
const arqIds = new URL("data/gtafits/ids.json", raiz);
let ids = {};
try { ids = JSON.parse(await readFile(arqIds, "utf8")); } catch {}
const idProprio = (gf) => (ids[gf] ??= `gf-${randomBytes(5).toString("hex")}`);

const lojas = dados.refs.sources
  .filter((s) => s.type === "store" && CATEGORIA[s.category])
  .map((s) => {
    const { x, y } = aplicar(T, s.lng, s.lat);
    return { id: idProprio(s.id), gfId: String(s.id), nome: s.name, categoria: CATEGORIA[s.category], estilo: ESTILO[s.category], coords: { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 } };
  });

// ---- 3. Peças: nome, tipo, personagem e em quais lojas ----
const tags = new Map(dados.refs.tags.map((t) => [t.id, t]));
const lojaPorGf = new Map(lojas.map((l, i) => [l.gfId, i]));
const pecas = dados.data
  .map((it) => {
    const ts = it.tags.map((t) => tags.get(t.id)).filter(Boolean);
    const tipo = ts.find((t) => t.category === "Type");
    const cat = ts.find((t) => t.category === "Category");
    const quem = ts.filter((t) => t.category === "Character").map((t) => t.tag);
    return {
      nome: it.name,
      tipo: tipo?.label || tipo?.tag || cat?.label || cat?.tag || null,
      grupo: cat?.tag ?? null,
      personagem: quem.length === 1 ? quem[0] : null,
      slug: it.slug,
      // imagem no CDN do GTAFits: "i:<id>" (ícone) ou "r:<id>" (render 256 px)
      img: (() => {
        const m = (it.img ?? "").match(/\/(icons-v1|renders-v1\/256)\/([^/]+)\.webp$/);
        return m ? `${m[1].startsWith("icons") ? "i" : "r"}:${m[2]}` : null;
      })(),
      lojas: (it.sources ?? []).map((s) => lojaPorGf.get(String(s))).filter((i) => i !== undefined),
    };
  })
  .filter((p) => p.lojas.length);

await mkdir(new URL("data/gtafits/", raiz), { recursive: true });
await writeFile(new URL("data/gtafits/lojas.json", raiz), JSON.stringify(lojas, null, 1));
await writeFile(new URL("data/gtafits/pecas.json", raiz), JSON.stringify(pecas));
await writeFile(arqIds, JSON.stringify(ids, null, 1));
const n = {};
for (const l of lojas) n[l.categoria] = (n[l.categoria] ?? 0) + 1;
console.log("lojas:", n, "· peças com loja:", pecas.length, "de", dados.data.length);
