/* Rota Leonida: service worker para uso offline (segunda tela).
   - App e arquivos com hash (/_next/static, /glyphs, /marca): cache primeiro
   - Dados (/data) e páginas: rede primeiro, cache se estiver offline
   - Mapa (/tiles/leonida.pmtiles, no próprio site ou no R2): se o usuário baixou o mapa,
     responde os pedidos parciais (Range) a partir da cópia salva no aparelho */
const VERSAO = "rl-v2";
const CACHE_APP = `${VERSAO}-app`;
const CACHE_MAPA = "rl-mapa-v1"; // mesmo nome usado em lib/offline.ts
const MAPA = "/tiles/leonida.pmtiles";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_APP).then((c) => c.addAll(["/", "/data/pontos.min.json", "/data/rotulos.json", "/data/missoes.json"])).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("rl-v") && !k.startsWith(VERSAO)).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

// Cópia salva do mapa, lida do cache uma vez só (antes cada pedaço relia os 25 MB inteiros,
// o que no celular travava o zoom e deixava o mapa azul)
let mapaSalvo = null;
function lerMapaSalvo() {
  if (!mapaSalvo)
    mapaSalvo = caches
      .open(CACHE_MAPA)
      .then((c) => c.match(MAPA))
      .then((r) => (r ? r.blob() : null))
      .then((b) => (b && b.size > 1e6 ? b : null)) // cópia incompleta: ignora e usa a rede
      .catch(() => null);
  return mapaSalvo;
}

async function mapaParcial(req) {
  const blob = await lerMapaSalvo();
  if (!blob) return fetch(req);
  const range = req.headers.get("range");
  if (!range) return new Response(blob, { headers: { "Content-Type": "application/octet-stream" } });
  const m = /bytes=(\d+)-(\d*)/.exec(range);
  if (!m) return fetch(req);
  const ini = Number(m[1]);
  const fim = Math.min(m[2] ? Number(m[2]) : blob.size - 1, blob.size - 1);
  if (ini > fim) return fetch(req);
  return new Response(blob.slice(ini, fim + 1), {
    status: 206,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Range": `bytes ${ini}-${fim}/${blob.size}`,
      "Content-Length": String(fim - ini + 1),
    },
  });
}

// O app avisa quando baixa ou apaga o mapa offline
self.addEventListener("message", (e) => {
  if (e.data === "mapa-mudou") mapaSalvo = null;
});

async function cachePrimeiro(req) {
  const c = await caches.open(CACHE_APP);
  const r = await c.match(req);
  if (r) return r;
  const rede = await fetch(req);
  if (rede.ok) c.put(req, rede.clone());
  return rede;
}

async function redePrimeiro(req, reserva) {
  const c = await caches.open(CACHE_APP);
  try {
    const rede = await fetch(req);
    if (rede.ok) c.put(req, rede.clone());
    return rede;
  } catch {
    return (await c.match(req, { ignoreSearch: true })) || (reserva && (await c.match(reserva))) || Response.error();
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname === MAPA) return e.respondWith(mapaParcial(req)); // mapa: daqui ou do R2
  if (url.pathname.startsWith("/glyphs/")) return e.respondWith(cachePrimeiro(req)); // letras do mapa (R2): guardadas para o modo offline
  if (url.origin !== self.location.origin) return; // fotos (R2), OpenStreetMap etc.: direto na rede
  if (/^\/(_next\/static|glyphs|marca)\//.test(url.pathname)) return e.respondWith(cachePrimeiro(req));
  if (url.pathname.startsWith("/data/")) return e.respondWith(redePrimeiro(req));
  if (req.mode === "navigate") return e.respondWith(redePrimeiro(req, "/"));
});
