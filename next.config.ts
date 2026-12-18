import type { NextConfig } from "next";

// Mesmo endereço de lib/site.ts (MIDIA_URL)
const MIDIA_R2 = (process.env.NEXT_PUBLIC_MIDIA_URL || "https://pub-3108e24174234f2b936016822232203a.r2.dev").replace(/\/$/, "");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Muda a cada publicação: entra no endereço dos arquivos de /data (lib/versao.ts)
  env: { NEXT_PUBLIC_VERSAO_DADOS: (process.env.VERCEL_GIT_COMMIT_SHA ?? Date.now().toString(36)).slice(0, 8) },
  // Categorias renomeadas na taxonomia por objetivo
  async redirects() {
    const mapa: Record<string, string> = {
      comida: "restaurantes",
      "vida-noturna": "bares",
      servicos: "oficinas",
      transporte: "estacoes",
      lazer: "atracoes",
      "servicos-publicos": "governo",
    };
    return [
      // Endereço antigo -> domínio próprio (o Google transfere a relevância com o 301).
      // /api fica de fora: webhooks (Stripe, Mercado Pago) não seguem redirecionamento.
      {
        source: "/:caminho((?!api/).*)",
        has: [{ type: "host" as const, value: "rotaleonida.vercel.app" }],
        destination: "https://rotaleonida.com/:caminho",
        permanent: true,
      },
      // Fotos e mapa moraram em public/; agora saem do Cloudflare R2 (não gastam banda da Vercel).
      // Links antigos (Google Imagens, páginas em cache) seguem para lá.
      ...["midia", "pecas", "tiles"].map((pasta) => ({
        source: `/${pasta}/:arquivo*`,
        destination: `${MIDIA_R2}/${pasta}/:arquivo*`,
        permanent: true,
      })),
      ...Object.entries(mapa).map(([de, para]) => ({
        source: `/categoria/${de}`,
        destination: `/categoria/${para}`,
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        // Tiles e dados mudam raramente; cache longo no CDN da Vercel.
        source: "/tiles/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=604800" }],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        // Dados: o endereço leva a versão da publicação (?v=, lib/versao.ts), então o navegador guarda sem perguntar de novo
        source: "/data/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Imagens da marca e letras do mapa: quase nunca mudam; o navegador guarda e não pede de novo à Vercel
        source: "/brand/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
      {
        source: "/glyphs/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
      // Páginas de item (milhares): renderizadas no servidor e guardadas no CDN por 1 dia, sem ISR
      ...["/onde-fica/:slug", "/en/location/:slug", "/local/:slug", "/roupas/:grupo/:slug"].map((source) => ({
        source,
        headers: [{ key: "Vercel-CDN-Cache-Control", value: "max-age=86400, stale-while-revalidate=604800" }],
      })),
      {
        // Fotos das peças: o nome é o código da imagem, então não mudam
        source: "/pecas/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
