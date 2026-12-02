// Coleta preços e imagens das peças do GTAFits (uso autorizado pelo GTAFits).
// Roda NO SEU COMPUTADOR (o site bloqueia servidores em nuvem). Precisa só do Node 18+.
//
//   node coletar-gtafits.mjs
//
// Cria a pasta gtafits-export/ com:
//   precos.json        { "<slug>": [preço, ...] }
//   imagens/<id>.webp  ícone de cada peça
// Vai devagar de propósito (3 pedidos por vez, com pausa) e pode ser interrompido:
// ao rodar de novo, continua de onde parou. Ao terminar, compacte a pasta gtafits-export.
import { mkdir, readFile, writeFile, access } from "node:fs/promises";

const API = "https://gtafits.com/api/units";
const PASTA = "gtafits-export";
const PARALELO = 3;
const PAUSA_MS = 350;
const CABECALHOS = { "User-Agent": "RotaLeonida-coletor/1.0 (fan map, autorizado)", Accept: "application/json" };

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const existe = (f) => access(f).then(() => true, () => false);

async function pegar(url, tipo = "json", tentativas = 4) {
  for (let t = 1; ; t++) {
    try {
      const r = await fetch(url, { headers: CABECALHOS });
      if (r.ok) return tipo === "json" ? r.json() : Buffer.from(await r.arrayBuffer());
      if (r.status === 404) return null;
      if (t >= tentativas) throw new Error(`HTTP ${r.status}`);
    } catch (e) {
      if (t >= tentativas) throw e;
    }
    await dormir(2000 * t);
  }
}

await mkdir(`${PASTA}/imagens`, { recursive: true });
const arqPrecos = `${PASTA}/precos.json`;
const precos = (await existe(arqPrecos)) ? JSON.parse(await readFile(arqPrecos, "utf8")) : {};

console.log("Baixando a lista de peças…");
const lista = await pegar(`${API}?type=items&lang=pt-BR`);
const itens = lista?.data ?? [];
if (!itens.length) throw new Error("A lista veio vazia. Abra gtafits.com no navegador e tente de novo.");
console.log(`${itens.length} peças. Já coletados: ${Object.keys(precos).length}.`);

let feitos = 0, erros = 0, ultimoSalvo = Date.now();
async function processar(it) {
  if (!(it.slug in precos)) {
    const d = await pegar(`${API}?slug=${encodeURIComponent(it.slug)}&lang=pt-BR`);
    precos[it.slug] = d?.data?.prices ?? [];
    await dormir(PAUSA_MS);
  }
  const m = (it.img ?? "").match(/\/(icons-v1|renders-v1\/256)\/([^/]+)\.webp$/);
  if (m) {
    const nome = `${m[1].startsWith("icons") ? "i" : "r"}-${m[2]}.webp`;
    const arq = `${PASTA}/imagens/${nome}`;
    if (!(await existe(arq))) {
      const img = await pegar(it.img, "bin");
      if (img) await writeFile(arq, img);
      await dormir(PAUSA_MS);
    }
  }
}

const fila = [...itens];
await Promise.all(
  Array.from({ length: PARALELO }, async () => {
    for (let it; (it = fila.shift()); ) {
      try {
        await processar(it);
      } catch (e) {
        erros++;
        console.warn(`  falhou ${it.slug}: ${e.message}`);
      }
      if (++feitos % 100 === 0) console.log(`  ${feitos}/${itens.length}`);
      if (Date.now() - ultimoSalvo > 15000) {
        ultimoSalvo = Date.now();
        await writeFile(arqPrecos, JSON.stringify(precos));
      }
    }
  })
);
await writeFile(arqPrecos, JSON.stringify(precos));
const comPreco = Object.values(precos).filter((p) => p.length).length;
console.log(`Pronto: ${comPreco} peças com preço, ${erros} falhas. Compacte a pasta "${PASTA}" e envie.`);
if (erros) console.log("Dica: rode de novo para tentar só o que falhou.");
