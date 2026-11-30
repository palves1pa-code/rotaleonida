// Resolve os locais das missões (data/missoes.json) para coordenadas do mapa.
// - local "ponto": prédio exato do gtadb (pelo slug)
// - local "area": centro do rótulo da cidade/área/condado (marcado como aproximado)
// Saída: public/data/missoes.json
import { readFile, writeFile } from "node:fs/promises";

const raiz = new URL("../", import.meta.url);
const ler = async (p) => JSON.parse(await readFile(new URL(p, raiz), "utf8"));
const missoes = await ler("data/missoes.json");
const pontos = new Map((await ler("data/pontos.json")).map((p) => [p.slug, p]));
const rotulos = (await ler("public/data/rotulos.json")).features;

function resolver(l) {
  if (l.tipo === "ponto") {
    const p = pontos.get(l.slug);
    if (!p) throw new Error(`ponto inexistente: ${l.slug}`);
    return { nome: p.nome, slug: p.slug, id: p.origemId, lngLat: p.lngLat, aproximado: false }; // mesmo id do mapa (pontos.min.json)
  }
  const f = rotulos.find((r) => r.properties.original === l.nome && (!l.rotulo || r.properties.tipo === l.rotulo));
  if (!f) throw new Error(`área inexistente: ${l.nome}`);
  return { nome: l.nome.replace(/ County$/, ""), lngLat: f.geometry.coordinates, aproximado: true };
}

const conv = (m) => ({ ...m, locais: m.locais.map(resolver) });
const saida = {
  fonte: { nome: "GTA Wiki (Fandom)", licenca: "CC BY-SA 3.0", url: "https://gta.fandom.com/wiki/Missions_in_Grand_Theft_Auto_VI" },
  capitulos: missoes.capitulos,
  principais: missoes.principais.map(conv),
  secundarias: missoes.secundarias.map(conv),
};
await writeFile(new URL("public/data/missoes.json", raiz), JSON.stringify(saida));
console.log(`missões: ${saida.principais.length} principais, ${saida.secundarias.length} secundárias`);
