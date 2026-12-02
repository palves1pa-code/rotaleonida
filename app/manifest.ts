import type { MetadataRoute } from "next";
import { COR } from "@/lib/marca";
import { SITE } from "@/lib/site";

// Ícones da identidade v2 (public/brand/icon)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rota Leonida: mapa de Leonida em português",
    short_name: SITE.nome,
    description: SITE.descricao,
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: COR.noite,
    theme_color: COR.noite,
    icons: [
      { src: "/brand/icon/png/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon/png/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/icon/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/brand/icon/png/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
