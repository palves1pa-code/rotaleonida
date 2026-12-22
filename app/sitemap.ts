import { armasBanco, veiculosBanco } from "@/lib/servidor/catalogo";
import type { MetadataRoute } from "next";
import { CATEGORIAS } from "@/lib/categorias";
import { cidadesReais, pontosComPagina, pontosDaCategoria } from "@/lib/dados";
import { SITE } from "@/lib/site";
import { CATEGORIAS_GUIA } from "@/lib/guias";
import { REGIOES } from "@/lib/regioes";
import { DICAS, urlDica } from "@/lib/dicas";
import { ITENS, itemRico, urlItem, urlItemEn } from "@/lib/itens";
import { COLECOES, urlColecao, urlColecaoEn } from "@/lib/colecoes";
import { GRUPOS, PECAS, grupoListaTudo, pecasDoGrupo, tiposDoGrupo, urlPeca, urlTipo } from "@/lib/roupas";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE.url}${p}`;
  return [
    { url: u("/"), changeFrequency: "weekly", priority: 1, alternates: { languages: { en: u("/en") } } },
    { url: u("/en"), changeFrequency: "weekly", priority: 0.9, alternates: { languages: { "pt-BR": u("/") } } },
    { url: u("/categorias"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/guias"), changeFrequency: "weekly", priority: 0.8, alternates: { languages: { en: u("/en/guides") } } },
    { url: u("/en/guides"), changeFrequency: "weekly", priority: 0.8, alternates: { languages: { "pt-BR": u("/guias") } } },
    ...CATEGORIAS_GUIA.flatMap((c) => {
      const languages = { "pt-BR": u(`/guia/${c.id}`), en: u(`/en/guide/${c.id}`) };
      return [
        { url: languages["pt-BR"], changeFrequency: "weekly" as const, priority: 0.7, alternates: { languages } },
        { url: languages.en, changeFrequency: "weekly" as const, priority: 0.7, alternates: { languages } },
      ];
    }),
    { url: u("/indicar"), changeFrequency: "monthly", priority: 0.5 },
    { url: u("/controles"), changeFrequency: "weekly", priority: 0.9 },
    { url: u("/codigos"), changeFrequency: "weekly", priority: 0.9, alternates: { languages: { en: u("/en/codes") } } },
    { url: u("/en/codes"), changeFrequency: "weekly", priority: 0.9, alternates: { languages: { "pt-BR": u("/codigos") } } },
    { url: u("/colecoes"), changeFrequency: "weekly", priority: 0.8, alternates: { languages: { en: u("/en/collections") } } },
    { url: u("/en/collections"), changeFrequency: "weekly", priority: 0.8, alternates: { languages: { "pt-BR": u("/colecoes") } } },
    ...COLECOES.flatMap((c) => {
      const languages = { "pt-BR": u(urlColecao(c)), en: u(urlColecaoEn(c)) };
      return [
        { url: languages["pt-BR"], changeFrequency: "weekly" as const, priority: 0.8, alternates: { languages } },
        { url: languages.en, changeFrequency: "weekly" as const, priority: 0.8, alternates: { languages } },
      ];
    }),
    { url: u("/dicas"), changeFrequency: "weekly", priority: 0.8, alternates: { languages: { en: u("/en/tips") } } },
    { url: u("/en/tips"), changeFrequency: "weekly", priority: 0.8, alternates: { languages: { "pt-BR": u("/dicas") } } },
    ...DICAS.flatMap((d) => {
      const languages = { "pt-BR": u(urlDica(d, "pt")), en: u(urlDica(d, "en")) };
      return [
        { url: languages["pt-BR"], changeFrequency: "weekly" as const, priority: 0.8, alternates: { languages } },
        { url: languages.en, changeFrequency: "weekly" as const, priority: 0.8, alternates: { languages } },
      ];
    }),
    ...ITENS.filter(itemRico).flatMap((p) => {
      const languages = { "pt-BR": u(urlItem(p)), en: u(urlItemEn(p)) };
      return [
        { url: languages["pt-BR"], changeFrequency: "monthly" as const, priority: 0.5, alternates: { languages } },
        { url: languages.en, changeFrequency: "monthly" as const, priority: 0.5, alternates: { languages } },
      ];
    }),
    { url: u("/sobre"), changeFrequency: "monthly", priority: 0.3 },
    { url: u("/novidades"), changeFrequency: "weekly", priority: 0.4 },
    { url: u("/progresso"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/conquistas"), changeFrequency: "weekly", priority: 0.7 },
    { url: u("/sessao"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/garagem"), changeFrequency: "weekly", priority: 0.7 },
    { url: u("/retrospectiva"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/easter-eggs"), changeFrequency: "weekly", priority: 0.6 },
    { url: u("/privacidade"), changeFrequency: "yearly", priority: 0.1 },
    { url: u("/termos"), changeFrequency: "yearly", priority: 0.1 },
    { url: u("/regras-da-comunidade"), changeFrequency: "yearly", priority: 0.1 },
    { url: u("/flagra"), changeFrequency: "daily", priority: 0.7 },
    { url: u("/flagra/snapmatic"), changeFrequency: "monthly", priority: 0.8 },
    { url: u("/inspirado-em"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/regioes"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/arsenal"), changeFrequency: "weekly", priority: 0.7 },
    { url: u("/roupas"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/outfit"), changeFrequency: "weekly", priority: 0.7 },
    { url: u("/oficina"), changeFrequency: "weekly", priority: 0.7 },
    { url: u("/armeiro"), changeFrequency: "weekly", priority: 0.7 },
    { url: u("/veiculos"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/armas"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/tier-list"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/calculadora"), changeFrequency: "weekly", priority: 0.7 },
    ...veiculosBanco().map((v) => ({ url: u(`/veiculos/${v.id}`), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...armasBanco().map((a) => ({ url: u(`/armas/${a.id}`), changeFrequency: "monthly" as const, priority: 0.5 })),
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
