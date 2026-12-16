/** Domínio oficial (registrado em 12/2026) */
export const DOMINIO = "https://rotaleonida.com";

export const SITE = {
  nome: "Rota Leonida",
  descricao:
    "Mapa interativo de Leonida em português: hotéis, lojas, restaurantes, pontos turísticos e o lugar real na Flórida de cada um. Marque o que já achou.",
  // Domínio próprio em produção; prévias da Vercel usam o próprio endereço
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_ENV === "production" ? DOMINIO : null) ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
};

export { AVISO_LEGAL, CREDITO_MAPA } from "./marca";

/** E-mail de contato do projeto (privacidade, pedidos de exclusão) */
export const CONTATO = "rotaleonidagta6@gmail.com";

/** WhatsApp do suporte do Passe (só números, com DDI 55). Vazio: o botão de suporte abre o e-mail. */
export const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || "5511972391687").replace(/\D/g, "");

/** Link de "comprei e não liberou": WhatsApp com a mensagem pronta (ou e-mail, se não houver número) */
export function linkSuporte(mensagem: string) {
  return WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`
    : `mailto:${CONTATO}?subject=${encodeURIComponent("Passe Leonida")}&body=${encodeURIComponent(mensagem)}`;
}

/**
 * Base pública das fotos: bucket "rotaleonida-midia" no Cloudflare R2 (endereço r2.dev).
 * Para usar um domínio próprio (ex.: midia.rotaleonida.com), defina NEXT_PUBLIC_MIDIA_URL.
 */
export const MIDIA_URL = (
  process.env.NEXT_PUBLIC_MIDIA_URL || "https://pub-3108e24174234f2b936016822232203a.r2.dev"
).replace(/\/$/, "");

/** Arquivo PMTiles do mapa, servido pelo R2 (não gasta banda da Vercel). NEXT_PUBLIC_TILES_URL troca o endereço. */
export const TILES_URL = process.env.NEXT_PUBLIC_TILES_URL || `${MIDIA_URL}/tiles/leonida.pmtiles`;

/** Endereço no R2 de um arquivo que antes ficava em public/ (ex.: "/pecas/g/x.webp", "/midia/r/y-1.webp") */
export const midia = (caminho: string) => `${MIDIA_URL}${caminho}`;

export function urlFoto(arquivo: string) {
  return MIDIA_URL ? `${MIDIA_URL}/fotos/6/${encodeURIComponent(arquivo)}.webp` : null;
}
