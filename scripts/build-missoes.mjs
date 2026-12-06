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
  // créditos de todas as fontes usadas em data/missoes.json (ver _fonte e o campo fonte de cada missão)
  fontes: [
    { nome: "GTA Wiki (Fandom)", licenca: "CC BY-SA 3.0", url: "https://gta.fandom.com/wiki/Missions_in_Grand_Theft_Auto_VI" },
    { nome: "GTABase", url: "https://www.gtabase.com/missions/gta-6/" },
    { nome: "Dexerto", url: "https://www.dexerto.com/wikis/gta-6/mission-list/" },
    { nome: "FandomWire", url: "https://fandomwire.com/gta-6-all-missables-checklist-every-chapter/" },
    { nome: "eGamers", url: "https://egamers.io/gta-6-missables-guide-what-disappears-in-each-chapter-and-when-to-save/" },
    { nome: "PowerPyx", url: "https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/" },
  ],
  capitulos: missoes.capitulos,
  principais: missoes.principais.map(conv),
  secundarias: missoes.secundarias.map(conv),
};
await writeFile(new URL("public/data/missoes.json", raiz), JSON.stringify(saida));
// confere referências internas (ponto sem retorno aponta para uma missão do próprio capítulo)
for (const c of saida.capitulos) {
  if (c.pontoSemRetorno && !saida.principais.some((m) => m.id === c.pontoSemRetorno && m.capitulo === c.numero))
    throw new Error(`ponto sem retorno inválido no capítulo ${c.numero}: ${c.pontoSemRetorno}`);
}
const ids = [...saida.principais, ...saida.secundarias].map((m) => m.id);
if (new Set(ids).size !== ids.length) throw new Error("id de missão repetido");
console.log(`missões: ${saida.principais.length} principais, ${saida.secundarias.length} secundárias`);
