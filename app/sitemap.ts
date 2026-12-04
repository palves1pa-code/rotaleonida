import type { MetadataRoute } from "next";
import { CATEGORIAS } from "@/lib/categorias";
import { cidadesReais, pontosComPagina, pontosDaCategoria } from "@/lib/dados";
import { SITE } from "@/lib/site";
import { CATEGORIAS_GUIA } from "@/lib/guias";
import { REGIOES } from "@/lib/regioes";
import { GRUPOS, PECAS, grupoListaTudo, pecasDoGrupo, tiposDoGrupo, urlPeca, urlTipo } from "@/lib/roupas";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE.url}${p}`;
  return [
    { url: u("/"), changeFrequency: "weekly", priority: 1 },
    { url: u("/categorias"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/guias"), changeFrequency: "weekly", priority: 0.8 },
    ...CATEGORIAS_GUIA.map((c) => ({ url: u(`/guia/${c.id}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: u("/sobre"), changeFrequency: "monthly", priority: 0.3 },
    { url: u("/conquistas"), changeFrequency: "weekly", priority: 0.7 },
    { url: u("/easter-eggs"), changeFrequency: "weekly", priority: 0.6 },
    { url: u("/privacidade"), changeFrequency: "yearly", priority: 0.1 },
    { url: u("/termos"), changeFrequency: "yearly", priority: 0.1 },
    { url: u("/inspirado-em"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/regioes"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/arsenal"), changeFrequency: "weekly", priority: 0.7 },
    { url: u("/roupas"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/outfit"), changeFrequency: "weekly", priority: 0.7 },
    ...GRUPOS.filter((g) => pecasDoGrupo(g).length).map((g) => ({ url: u(`/roupas/${g.slug}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...GRUPOS.filter((g) => !grupoListaTudo(g)).flatMap((g) => tiposDoGrupo(g).map(([t]) => ({ url: u(urlTipo(g, t)), changeFrequency: "weekly" as const, priority: 0.6 }))),
    ...PECAS.map((p) => ({ url: u(urlPeca(p)), changeFrequency: "monthly" as const, priority: 0.4 })),
    { url: u("/perguntas-frequentes"), changeFrequency: "weekly", priority: 0.8 },
    ...REGIOES.map((r) => ({ url: u(`/regiao/${r.slug}`), changeFrequency: "weekly" as const, priority: r.tipo === "area" ? 0.5 : 0.7 })),
    ...cidadesReais().map((c) => ({ url: u(`/inspirado-em/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...CATEGORIAS.filter((c) => pontosDaCategoria(c.id).length > 0).map((c) => ({ url: u(`/categoria/${c.id}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...pontosComPagina().map((p) => ({
      url: u(`/local/${p.slug}`),
      lastModified: p.atualizadoEm ?? undefined,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
