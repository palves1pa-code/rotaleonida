import type { NextConfig } from "next";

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
    return Object.entries(mapa).map(([de, para]) => ({
      source: `/categoria/${de}`,
      destination: `/categoria/${para}`,
      permanent: true,
    }));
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
        // Dados mudam a cada publicação: o navegador sempre confere se há versão nova (a CDN é renovada no deploy)
        source: "/data/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate, s-maxage=86400" }],
      },
      {
        // Fotos das peças: o nome é o código da imagem, então não mudam
        source: "/pecas/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
