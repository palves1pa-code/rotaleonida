// Recebe a pasta gerada por coletar-gtafits.mjs (preços e imagens do GTAFits, uso autorizado).
// Uso: node scripts/importar-gtafits-extras.mjs caminho/gtafits-export
//   precos.json  -> data/gtafits/precos.json (lido por build-pontos.mjs)
//   imagens/*.webp -> public/pecas/*.webp reduzidas a 96 px (mapa) e public/pecas/g/*.webp originais 256 px
//   (catálogo e outfit). Hospedadas aqui, sem hotlink.
// Depois rode: npm run dados:gerar
import { readdir, readFile, writeFile, mkdir, access, copyFile } from "node:fs/promises";
import sharp from "sharp";

const raiz = new URL("../", import.meta.url);
const pasta = process.argv[2];
if (!pasta) {
  console.error("Uso: node scripts/importar-gtafits-extras.mjs caminho/gtafits-export");
  process.exit(1);
}
const existe = (f) => access(f).then(() => true, () => false);

if (await existe(`${pasta}/precos.json`)) {
  const precos = JSON.parse(await readFile(`${pasta}/precos.json`, "utf8"));
  await mkdir(new URL("data/gtafits/", raiz), { recursive: true });
  await writeFile(new URL("data/gtafits/precos.json", raiz), JSON.stringify(precos));
  console.log("preços:", Object.values(precos).filter((p) => p?.length).length, "peças com preço");
}

const destino = new URL("public/pecas/", raiz);
await mkdir(new URL("g/", destino), { recursive: true });
let novas = 0, falhas = 0;
const arquivos = (await readdir(`${pasta}/imagens`).catch(() => [])).filter((f) => /^[ir]-[\w-]+\.webp$/.test(f));
for (const f of arquivos) {
  const grande = new URL(`g/${f}`, destino);
  if (!(await existe(grande))) await copyFile(`${pasta}/imagens/${f}`, grande);
  const saida = new URL(f, destino);
  if (await existe(saida)) continue;
  try {
    await sharp(`${pasta}/imagens/${f}`)
      .resize(96, 96, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 72, effort: 6 })
      .toFile(saida.pathname);
    novas++;
  } catch {
    falhas++;
  }
}
console.log(`imagens: ${novas} novas, ${arquivos.length - novas - falhas} já existiam, ${falhas} com erro`);
