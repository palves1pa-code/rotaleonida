// Dados estruturados (schema.org) para o Google: uma ou mais marcações JSON-LD por página.
import { SITE } from "@/lib/site";

type Objeto = Record<string, unknown>;

export function JsonLd({ dados }: { dados: Objeto | Objeto[] }) {
  const lista = Array.isArray(dados) ? dados : [dados];
  return (
    <>
      {lista.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          // "<" escapado para nenhum texto fechar a tag <script>
          dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...d }).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}

/** Trilha de navegação: [["Guias", "/guias"], ["Meteoritos", "/guia/meteoritos"], ["Meteorito 001"]] */
export function trilha(itens: [string, string?][]): Objeto {
  return {
    "@type": "BreadcrumbList",
    itemListElement: itens.map(([nome, url], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: nome,
      ...(url ? { item: `${SITE.url}${url}` } : {}),
    })),
  };
}

/** Lista de páginas (ex.: os itens de um guia) */
export function listaDeItens(nome: string, itens: { nome: string; url: string }[]): Objeto {
  return {
    "@type": "ItemList",
    name: nome,
    numberOfItems: itens.length,
    itemListElement: itens.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.nome, url: `${SITE.url}${it.url}` })),
  };
}

export const absoluta = (url: string) => (url.startsWith("http") ? url : `${SITE.url}${url}`);
