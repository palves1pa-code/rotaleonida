import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/Pagina";
import { CartaoPeca } from "@/components/roupas/CartaoPeca";
import { GRUPOS, grupoListaTudo, grupoPorSlug, tipoPorSlug, tiposDoGrupo, urlPeca, urlTipo } from "@/lib/roupas";
import { SITE } from "@/lib/site";
import { formatarNumero, slugify } from "@/lib/texto";

// Uma página por tipo nos grupos grandes (nos pequenos, todas as peças já estão na página do grupo)
export const dynamicParams = false;
export const generateStaticParams = () =>
  GRUPOS.filter((g) => !grupoListaTudo(g)).flatMap((g) => tiposDoGrupo(g).map(([t]) => ({ grupo: g.slug, tipo: slugify(t) })));

type Props = { params: Promise<{ grupo: string; tipo: string }> };

async function achar(params: Props["params"]) {
  const { grupo, tipo } = await params;
  const g = grupoPorSlug(grupo);
  const t = g && tipoPorSlug(g, tipo);
  return g && t ? { g, tipo: t[0], pecas: t[1] } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await achar(params);
  if (!a) return {};
  const n = formatarNumero(a.pecas.length);
  const nome = `${a.tipo} (${a.g.nome.toLowerCase()})`;
  return {
    title: `${nome} do GTA 6: ${n} ${a.pecas.length === 1 ? "item" : "itens"} com preço e loja`,
    description: `Todos os itens do tipo ${a.tipo.toLowerCase()} em ${a.g.nome.toLowerCase()} no GTA 6, com foto, preço e a loja de Leonida onde comprar cada um.`,
    alternates: { canonical: urlTipo(a.g, a.tipo) },
  };
}

export default async function PaginaTipo({ params }: Props) {
  const a = await achar(params);
  if (!a) notFound();
  const { g, tipo, pecas } = a;
  const outros = tiposDoGrupo(g).filter(([t]) => t !== tipo);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Roupas", item: `${SITE.url}/roupas` },
      { "@type": "ListItem", position: 2, name: g.nome, item: `${SITE.url}/roupas/${g.slug}` },
      { "@type": "ListItem", position: 3, name: tipo, item: `${SITE.url}${urlTipo(g, tipo)}` },
    ],
  };

  return (
    <Pagina>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="migalhas">
        <Link prefetch={false} href="/roupas">Roupas</Link> › <Link prefetch={false} href={`/roupas/${g.slug}`}>{g.nome}</Link> › {tipo}
      </p>
      <h1>
        {tipo} do GTA 6 <small className="h1-sub">{g.nome}</small>
      </h1>
      <p>
        {formatarNumero(pecas.length)} {pecas.length === 1 ? "item" : "itens"}, com foto, preço e a loja onde comprar em Leonida.
      </p>
      <div className="grade-pecas">
        {pecas.map((p) => (
          <CartaoPeca key={p.slug} p={{ ...p, href: urlPeca(p) }} />
        ))}
      </div>
      {outros.length > 0 && (
        <>
          <h2>Outros tipos de {g.nome.toLowerCase()}</h2>
          <nav className="filtros" aria-label="Outros tipos">
            {outros.map(([t, ps]) => (
              <Link prefetch={false} key={t} className="chip chip-mini" href={urlTipo(g, t)}>
                {t} ({ps.length})
              </Link>
            ))}
          </nav>
        </>
      )}
      <p className="fonte-dados">
        Dados:{" "}
        <a href="https://gtafits.com/pt-br/items" target="_blank" rel="noopener noreferrer">
          GTAFits
        </a>{" "}
        (uso autorizado).
      </p>
    </Pagina>
  );
}
