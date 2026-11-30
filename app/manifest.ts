import type { MetadataRoute } from "next";
import { COR } from "@/lib/marca";
import { SITE } from "@/lib/site";

// Ícones de /brand/icon (copiados para /marca/icon no build)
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
    background_color: COR.asfalto,
    theme_color: COR.asfalto,
    icons: [
      { src: "/marca/icon/png/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/marca/icon/png/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/marca/icon/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/marca/icon/png/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
