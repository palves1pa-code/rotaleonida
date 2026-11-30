export const SITE = {
  nome: "Rota Leonida",
  descricao:
    "Mapa interativo de Leonida em português: hotéis, lojas, restaurantes, pontos turísticos e o lugar real na Flórida de cada um. Marque o que já achou.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
};

export const CREDITO_MAPA =
  "Mapa e pontos de referência: GTA VI Mapping Community / gtadb.org (CC BY 4.0)";

export const AVISO_FA =
  "Projeto de fã, sem vínculo com a Rockstar Games ou a Take-Two Interactive. Todas as marcas pertencem aos seus donos.";

/** Arquivo PMTiles do mapa (no próprio site). NEXT_PUBLIC_TILES_URL permite mover para um CDN/R2. */
export const TILES_URL = process.env.NEXT_PUBLIC_TILES_URL || "/tiles/leonida.pmtiles";

/** Base pública das fotos (R2). Sem ela, as fotos simplesmente não aparecem. */
export const MIDIA_URL = (process.env.NEXT_PUBLIC_MIDIA_URL || "").replace(/\/$/, "");

export function urlFoto(arquivo: string) {
  return MIDIA_URL ? `${MIDIA_URL}/fotos/6/${encodeURIComponent(arquivo)}.webp` : null;
}
