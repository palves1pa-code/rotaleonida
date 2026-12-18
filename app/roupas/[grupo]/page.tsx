import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/Pagina";
import { LooksFilme } from "@/components/roupas/LooksFilme";
import { CartaoPeca } from "@/components/roupas/CartaoPeca";
import { GRUPOS, grupoListaTudo, grupoPorSlug, pecasDoGrupo, tiposDoGrupo, urlPeca, urlTipo } from "@/lib/roupas";
import { SITE } from "@/lib/site";
import { formatarNumero, slugify } from "@/lib/texto";

export const dynamicParams = false;
export const generateStaticParams = () => GRUPOS.filter((g) => pecasDoGrupo(g).length).map((g) => ({ grupo: g.slug }));

type Props = { params: Promise<{ grupo: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = grupoPorSlug((await params).grupo);
  if (!g) return {};
  const n = formatarNumero(pecasDoGrupo(g).length);
  return {
    title: `${g.nome} do GTA 6: ${n} itens com preço e onde comprar`,
    description: `Todos os ${n} itens de ${g.nome.toLowerCase()} do GTA 6 (${g.descricao}), com foto, preço e a loja de Leonida onde encontrar cada um.`,
    alternates: { canonical: `/roupas/${g.slug}` },
  };
}

export default async function PaginaGrupo({ params }: Props) {
  const g = grupoPorSlug((await params).grupo);
  if (!g) notFound();
  const tipos = tiposDoGrupo(g);
  const total = pecasDoGrupo(g).length;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Roupas", item: `${SITE.url}/roupas` },
      { "@type": "ListItem", position: 2, name: g.nome, item: `${SITE.url}/roupas/${g.slug}` },
    ],
  };

  return (
    <Pagina>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="migalhas">
        <Link prefetch={false} href="/roupas">Roupas</Link> › {g.nome}
      </p>
      <h1>{g.nome} do GTA 6</h1>
      <p>
        {formatarNumero(total)} itens de {g.descricao}, com foto, preço e a loja onde comprar em Leonida.
      </p>
      <LooksFilme />
      {grupoListaTudo(g) ? (
        <>
          {tipos.length > 1 && (
            <nav className="filtros" aria-label="Tipos">
              {tipos.map(([tipo, pecas]) => (
                <a key={tipo} className="chip chip-mini" href={`#${slugify(tipo)}`}>
                  {tipo} ({pecas.length})
                </a>
              ))}
            </nav>
          )}
          {tipos.map(([tipo, pecas]) => (
            <section key={tipo} id={slugify(tipo)}>
              {tipos.length > 1 && <h2>{tipo}</h2>}
              <div className="grade-pecas">
                {pecas.map((p) => (
                  <CartaoPeca key={p.slug} p={{ ...p, href: urlPeca(p) }} />
                ))}
              </div>
            </section>
          ))}
        </>
      ) : (
        <div className="grade-pecas">
          {tipos.map(([tipo, pecas]) => {
            const foto = pecas.find((p) => p.foto)?.foto ?? null;
            return (
              <CartaoPeca
                key={tipo}
                p={{ nome: tipo, tipo: `${formatarNumero(pecas.length)} ${pecas.length === 1 ? "item" : "itens"}`, personagem: null, foto, preco: null, href: urlTipo(g, tipo) }}
              />
            );
          })}
        </div>
      )}
      <p className="fonte-dados">
        Dados:{" "}
        <a href="https://gtafits.com/pt-br/items" target="_blank" rel="noopener noreferrer">
          GTAFits
        </a>{" "}
        (uso autorizado). <Link prefetch={false} href="/roupas">Ver todas as categorias</Link>.
      </p>
    </Pagina>
  );
}
