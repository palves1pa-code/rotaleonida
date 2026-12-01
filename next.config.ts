import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
        source: "/data/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400" }],
      },
    ];
  },
};

export default nextConfig;
