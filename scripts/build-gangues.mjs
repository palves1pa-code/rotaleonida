// Territórios de gangues: polígono da área (gtadb) + texto da GTA Wiki (data/gangues.json).
// Saída: public/data/gangues.json (GeoJSON com polígonos e pontos de rótulo)
import { readFile, writeFile } from "node:fs/promises";
import { jogoParaLngLat } from "./coords.mjs";
import { area, polylabel } from "./geo.mjs";

const raiz = new URL("../", import.meta.url);
const ler = async (p) => JSON.parse(await readFile(new URL(p, raiz), "utf8"));
const { gangues } = await ler("data/gangues.json");
const regioes = await ler("data/fontes/gtadb-regions.json");

const feicoes = [];
for (const g of gangues) {
  // a área pode ser um polígono só (bairro) ou uma cidade com vários polígonos
  const polis = regioes.filter((r) => r.name === g.area || r.municipality === g.area);
  if (!polis.length) throw new Error(`área não encontrada: ${g.area}`);
  const props = { id: g.id, nome: g.nome, area: g.area, descricao: g.descricao, fonteOficial: g.fonteOficial };
  feicoes.push({
    type: "Feature",
    geometry: {
      type: "MultiPolygon",
      coordinates: polis.map((r) => {
        const anel = r.points.map(([x, y]) => jogoParaLngLat(x, y));
        anel.push(anel[0]);
        return [anel];
      }),
    },
    properties: props,
  });
  const maior = polis.sort((a, b) => area(b.points) - area(a.points))[0];
  const [x, y] = polylabel(maior.points);
  feicoes.push({ type: "Feature", geometry: { type: "Point", coordinates: jogoParaLngLat(x, y) }, properties: props });
}
await writeFile(new URL("public/data/gangues.json", raiz), JSON.stringify({ type: "FeatureCollection", features: feicoes }));
console.log(`territórios: ${gangues.length}`);
