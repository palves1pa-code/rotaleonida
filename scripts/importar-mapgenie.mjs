// Importa do Map Genie (mapgenie.io, IGN), com autorização, as localizações de
// veículos e armas raras de Leonida e converte para o nosso mapa.
//
// Saída: data/mapgenie/itens.json (campos originais em inglês, já em coordenadas do jogo).
// A tradução das frases fica em data/mapgenie/traducoes.json (gerada à parte e revisada).
//
// Coordenadas: transformação afim Map Genie -> jogo ajustada com 95 estabelecimentos de
// mesmo nome nos dois mapas (erro mediano ~7 unidades). Ver data/mapgenie/transform.json.
import { readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";

const raiz = new URL("../", import.meta.url);
const MAPA = "https://mapgenie.io/grand-theft-auto-6/maps/leonida";

export const CATEGORIAS_MG = {
  29095: "veiculos-raros",
  29096: "veiculos-randy",
  29097: "veiculos-moses",
  29186: "carros-wyman",
  29166: "armas-unicas",
  29041: "lojas-armas", // estoque e serviços das lojas de armas
  29066: "easter-eggs", // "Curiosity": lugares escondidos para escanear com o celular
  // Colecionáveis
  29155: "meteoritos", 29182: "flamingos", 29146: "dobroes", 29149: "tesouro", 29148: "tesouro",
  29185: "visuais-unicos", 29184: "visuais-unicos", 29183: "visuais-unicos",
  29120: "leituras", 29093: "leituras", 29143: "playlists",
  29144: "murais", 29152: "murais", 29153: "murais", 29196: "meditacao",
  // Saltos e acrobacias
  29019: "saltos", 29060: "sob-pontes", 29059: "voo-faca", 29057: "base-jump",
  // Dinheiro e crime
  29021: "caixas-eletronicos", 29037: "caixas-eletronicos", 29083: "cofres",
  29051: "lojas-assalto", 29054: "lojas-assalto", 29052: "lojas-assalto", 29216: "laboratorios",
  // Diversão
  29084: "corridas", 29085: "corridas", 29086: "corridas", 29087: "corridas", 29088: "corridas",
  29089: "corridas", 29090: "corridas", 29091: "corridas", 29142: "drones", 29028: "fliperamas",
  29099: "pesca", 29017: "estandes-tiro", 29011: "basquete", 29061: "sinuca", 29013: "golfe", 29015: "golfe",
  // Garagens à venda
  29062: "garagens", 29063: "garagens",
};
// Categorias antigas (veículos e armas raras) guardam até 3 fotos; as novas, 1 (tamanho do site).
const ANTIGAS = new Set(["visuais-unicos", "veiculos-raros", "veiculos-randy", "veiculos-moses", "carros-wyman", "armas-unicas", "lojas-armas", "easter-eggs", "cartas"]);
const EXTRAS = { 29037: { Towable: "Yes" } };
// Cartas colecionáveis: uma categoria nossa, com a coleção (time, série) guardada no item
export const COLECOES_CARTAS = {
  29167: "Los Santos Corkers", 29168: "Vice City Flamingos", 29169: "Liberty City Swingers",
  29170: "Vice City Narcos", 29171: "Los Santos Panic", 29172: "Liberty City Penetrators",
  29173: "Vice City Manatees", 29174: "Los Santos Pounders", 29175: "Liberty City Wrath",
  29176: "Vice City Club de Futbol", 29177: "B.A.M. Backyard Wrestling", 29178: "America's Next Top Hooker",
  29112: "Jack of Hearts", 29113: "Delights", 29114: "Nine1Nine",
  29179: "Right Wing: America's Hero", 29180: "Ed Universe", 29181: "Legends of Ratface",
};
for (const id of Object.keys(COLECOES_CARTAS)) CATEGORIAS_MG[id] = "cartas";

const T = JSON.parse(await readFile(new URL("data/mapgenie/transform.json", raiz), "utf8"));
const paraJogo = (lng, lat) => ({
  x: Math.round((T.x[0] * lng + T.x[1] * lat + T.x[2]) * 100) / 100,
  y: Math.round((T.y[0] * lng + T.y[1] * lat + T.y[2]) * 100) / 100,
});

/** "**Location:** ... **Access:** Locked ..." -> { Location: "...", Access: "Locked" } */
function campos(md) {
  const out = {};
  for (const m of (md ?? "").matchAll(/\*\*([^*:]+):\*\*\s*([\s\S]*?)(?=\s*\*\*[^*:]+:\*\*|$)/g)) {
    out[m[1].trim()] = m[2].replace(/\s+/g, " ").trim();
  }
  return out;
}

// Uso: node scripts/importar-mapgenie.mjs caminho/do/arquivo.json
// O arquivo é o export de dados do mapa de Leonida enviado pelo Map Genie (ou salvo pelo
// navegador a partir da página de dados do mapa). O script não acessa o site deles.
const arquivo = process.argv[2];
if (!arquivo) {
  console.error("Informe o arquivo de dados do Map Genie: node scripts/importar-mapgenie.mjs dados.json");
  process.exit(1);
}
const dados = JSON.parse(await readFile(arquivo, "utf8"));

// IDs próprios e aleatórios (não derivados do Map Genie), guardados para ficarem estáveis
// entre importações e não apagarem o progresso dos jogadores.
const arqIds = new URL("data/mapgenie/ids.json", raiz);
let ids = {};
try {
  ids = JSON.parse(await readFile(arqIds, "utf8"));
} catch {}
const idProprio = (mgId) => (ids[mgId] ??= `rv-${randomBytes(5).toString("hex")}`);

const itens = dados.locations
  .filter((l) => CATEGORIAS_MG[l.category_id])
  .map((l) => ({
    id: idProprio(l.id),
    mgId: l.id,
    categoria: CATEGORIAS_MG[l.category_id],
    titulo: l.title.trim(),
    campos: { ...campos(l.description), ...(COLECOES_CARTAS[l.category_id] ? { Collection: COLECOES_CARTAS[l.category_id] } : {}), ...EXTRAS[l.category_id] },
    // texto livre (sem "**Campo:**"), ex.: buracos do golfe, tesouros do naufrágio
    texto: /\*\*[^*:]+:\*\*/.test(l.description ?? "") ? null : (l.description ?? "").trim() || null,
    coords: paraJogo(Number(l.longitude), Number(l.latitude)),
    link: `${MAPA}?locationIds=${l.id}`,
    // até 3 fotos de como chegar (baixadas para o nosso site por scripts/baixar-fotos-raros.py)
    fotosOrigem: (l.media ?? [])
      .filter((m) => m.type === "image" && m.url)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .slice(0, ANTIGAS.has(CATEGORIAS_MG[l.category_id]) ? 3 : 1)
      .map((m) => m.url),
  }))
  .sort((a, b) => a.mgId - b.mgId);

await writeFile(new URL("data/mapgenie/itens.json", raiz), JSON.stringify(itens, null, 1));
await writeFile(arqIds, JSON.stringify(ids, null, 1));
const n = {};
for (const i of itens) n[i.categoria] = (n[i.categoria] ?? 0) + 1;
console.log("itens do Map Genie:", n);
