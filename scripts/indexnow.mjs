// Avisa Bing, Yandex e outros buscadores do IndexNow sobre páginas novas ou alteradas.
// A chave é pública por definição: fica em public/<chave>.txt para o buscador conferir.
//
// Uso:
//   node scripts/indexnow.mjs                         -> envia todas as URLs do sitemap do site
//   node scripts/indexnow.mjs /dicas /en/tips ...     -> envia só esses caminhos
//   SITE=https://novodominio.com node scripts/indexnow.mjs
import { readdir } from "node:fs/promises";

const SITE = (process.env.SITE || "https://rotaleonida.vercel.app").replace(/\/$/, "");
const host = new URL(SITE).host;
const chave = (await readdir(new URL("../public/", import.meta.url))).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, -4);
if (!chave) throw new Error("Chave do IndexNow não encontrada em public/");

// confere se a chave já está publicada no site (o buscador recusa se não estiver)
const r = await fetch(`${SITE}/${chave}.txt`);
if (!r.ok || (await r.text()).trim() !== chave) throw new Error(`A chave não está publicada em ${SITE}/${chave}.txt (faça o deploy antes)`);

let urls = process.argv.slice(2).map((p) => (p.startsWith("http") ? p : SITE + p));
if (!urls.length) {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
urls = [...new Set(urls)].filter((u) => new URL(u).host === host);
console.log(`${urls.length} URLs de ${host}`);

// até 10.000 URLs por envio
for (let i = 0; i < urls.length; i += 10000) {
  const lote = urls.slice(i, i + 10000);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: chave, keyLocation: `${SITE}/${chave}.txt`, urlList: lote }),
  });
  console.log(`lote ${i / 10000 + 1}: ${lote.length} URLs -> HTTP ${res.status} ${res.status === 200 || res.status === 202 ? "(aceito)" : await res.text()}`);
}
