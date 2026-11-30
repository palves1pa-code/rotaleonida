// Gera os nomes de condados, cidades e áreas para o mapa a partir de
// data/fontes/gtadb-regions.json (polígonos do gtadb.org, CC BY 4.0).
//
// Saída: public/data/rotulos.json (GeoJSON de pontos), com:
//   tipo: "condado" | "cidade" | "area" | "agua"
//   nome: nome exibido (PT-BR quando há tradução natural), original: nome no jogo
//   ordem: prioridade de colisão (menor aparece primeiro)
//   zmin: zoom do MapLibre a partir do qual o rótulo aparece
import { readFile, writeFile } from "node:fs/promises";
import { area, centroide, polylabel } from "./geo.mjs";
import { jogoParaLngLat } from "./coords.mjs";

const raiz = new URL("../", import.meta.url);
const regioes = JSON.parse(await readFile(new URL("data/fontes/gtadb-regions.json", raiz), "utf8"));

// Traduções conservadoras: só termos genéricos. Nomes próprios ficam como no jogo.
const FIXOS = {
  "Atlantic Ocean": "Oceano Atlântico",
  "Gulf of Leonida": "Golfo de Leonida",
  "Leonida Straits": "Estreito de Leonida",
  "Leonida Zoo": "Zoológico de Leonida",
  "Lake Leonida": "Lago Leonida",
  Landfill: "Aterro",
  "Mount Kalaga National Park": "Parque Nacional Mount Kalaga",
  "Gellhorn International Raceway": "Autódromo de Gellhorn",
  "Vice City International Airport": "Aeroporto de Vice City",
  "Leonard County Barrier Island": "Ilha-barreira de Leonard",
  "Lummox County Barrier Islands": "Ilhas-barreira de Lummox",
  "Northern Islands": "Ilhas do Norte",
  "Eastern Keys": "Keys do Leste",
  "Western Keys": "Keys do Oeste",
  "Inner Keys": "Keys Internas",
  "Outer Keys": "Keys Externas",
  "North Coast": "Costa Norte",
  "West Coast": "Costa Oeste",
  "North Beaches": "Praias do Norte",
  "North Shores": "Orla Norte",
  "North Cape": "Cabo Norte",
  "Ocean Beach South": "Ocean Beach Sul",
};
const DIRECOES = { North: "Norte", South: "Sul", East: "Leste", West: "Oeste" };

function traduzir(nome) {
  if (FIXOS[nome]) return FIXOS[nome];
  // "North Ambrosia" -> "Norte de Ambrosia"
  const m = nome.match(/^(North|South|East|West) (.+)$/);
  if (m) return `${DIRECOES[m[1]]} de ${m[2]}`;
  return nome;
}

const nomeCondado = (c) => c.replace(/ County$/, "");

const feicoes = [];
const add = (tipo, nome, original, [x, y], ordem, zmin, extra = {}) =>
  feicoes.push({
    type: "Feature",
    geometry: { type: "Point", coordinates: jogoParaLngLat(x, y) },
    properties: { tipo, nome, original, ordem, zmin, ...extra },
  });

// Média ponderada por área (para unir vários polígonos num só rótulo)
function centroAgrupado(lista) {
  let a = 0, x = 0, y = 0;
  for (const r of lista) {
    const ar = area(r.points);
    const [cx, cy] = centroide(r.points);
    a += ar;
    x += cx * ar;
    y += cy * ar;
  }
  return [x / a, y / a];
}

// 1) Condados
const condados = [...new Set(regioes.map((r) => r.county).filter(Boolean))];
for (const c of condados) {
  const lista = regioes.filter((r) => r.county === c);
  add("condado", nomeCondado(c).toUpperCase(), c, centroAgrupado(lista), 0, 0, { condado: c });
}

// 2) Cidades: Vice City e Vice Beach são a soma dos bairros; as outras são uma área só
const cidades = [...new Set(regioes.map((r) => r.municipality).filter(Boolean))];
for (const m of cidades) {
  const lista = regioes.filter((r) => r.municipality === m);
  const pos = lista.length === 1 ? polylabel(lista[0].points) : centroAgrupado(lista);
  const grande = ["Vice City", "Vice Beach", "Port Gellhorn", "Ambrosia"].includes(m);
  add("cidade", m, m, pos, grande ? 1 : 2, grande ? 2 : 3, { condado: lista[0].county });
}

// 3) Áreas e bairros (as que não são a própria cidade)
const areas = regioes
  .filter((r) => r.county && r.name !== r.municipality && r.name !== "Unknown")
  .map((r) => ({ r, ar: area(r.points) }))
  .sort((a, b) => b.ar - a.ar);
areas.forEach(({ r, ar }, i) => {
  // Áreas maiores aparecem antes; bairros pequenos só de perto
  // (filtros por zoom no MapLibre são avaliados em zooms inteiros)
  const zmin = ar > 1e6 ? 3 : ar > 2.5e5 ? 4 : 5;
  add("area", traduzir(r.name), r.name, polylabel(r.points), 10 + i, zmin, { condado: r.county, cidade: r.municipality });
});

// 4) Água
for (const r of regioes.filter((r) => !r.county)) {
  add("agua", traduzir(r.name), r.name, polylabel(r.points, 100), 5, 1.5);
}

await writeFile(
  new URL("public/data/rotulos.json", raiz),
  JSON.stringify({ type: "FeatureCollection", features: feicoes }),
);
const porTipo = {};
for (const f of feicoes) porTipo[f.properties.tipo] = (porTipo[f.properties.tipo] ?? 0) + 1;
console.log("rótulos:", porTipo);
