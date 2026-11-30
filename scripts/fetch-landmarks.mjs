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
