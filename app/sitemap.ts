import type { MetadataRoute } from "next";
import { CATEGORIAS } from "@/lib/categorias";
import { pontosComPagina, pontosDaCategoria } from "@/lib/dados";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE.url}${p}`;
  return [
    { url: u("/"), changeFrequency: "weekly", priority: 1 },
    { url: u("/categorias"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/sobre"), changeFrequency: "monthly", priority: 0.3 },
    ...CATEGORIAS.filter((c) => pontosDaCategoria(c.id).length > 0).map((c) => ({ url: u(`/categoria/${c.id}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...pontosComPagina().map((p) => ({
      url: u(`/local/${p.slug}`),
      lastModified: p.atualizadoEm ?? undefined,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
