// Baixa a base de pontos do gtadb.org (CC BY 4.0) para data/fontes/.
import { writeFile } from "node:fs/promises";

const FONTE = "https://map.gtadb.org/data/6/landmarks.json";
const res = await fetch(FONTE, {
  headers: {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36",
    Referer: "https://map.gtadb.org/",
  },
});
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const json = await res.json();
await writeFile(new URL("../data/fontes/gtadb-landmarks.json", import.meta.url), JSON.stringify(json));
console.log(`${Object.keys(json).length} pontos salvos.`);

// Polígonos de áreas/condados (usados para os nomes no mapa e o condado de cada ponto)
for (const [url, arquivo] of [
  ["https://api.gtadb.org/data/6/regions.json", "gtadb-regions.json"],
  ["https://api.gtadb.org/data/6/administrative_areas.json", "gtadb-administrative-areas.json"],
]) {
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/130", Referer: "https://map.gtadb.org/" } });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  await writeFile(new URL(`../data/fontes/${arquivo}`, import.meta.url), JSON.stringify(await r.json()));
  console.log(`${arquivo} salvo.`);
}
