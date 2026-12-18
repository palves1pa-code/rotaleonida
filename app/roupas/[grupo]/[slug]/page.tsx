import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Map, Shirt } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { BotaoOutfit } from "@/components/roupas/BotaoOutfit";
import { BotaoTenho } from "@/components/roupas/BotaoTenho";
import { CartaoPeca } from "@/components/roupas/CartaoPeca";
import { PECAS, grupoListaTudo, grupoPorSlug, pecaPorSlug, urlPeca, urlTipo, type Peca } from "@/lib/roupas";
import { SITE, midia } from "@/lib/site";
import { formatarNumero } from "@/lib/texto";

// Geradas na primeira visita e guardadas em cache (ISR), em vez de no build:
// pré-gerar milhares de páginas enchia o armazenamento de deploys da Vercel.
// Renderizada a cada pedido e guardada só no CDN (cabeçalho em next.config.ts): milhares de páginas
// em ISR estouravam a cota de escritas da Vercel, que zera a cada deploy.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ grupo: string; slug: string }> };

async function achar(params: Props["params"]) {
  const { grupo, slug } = await params;
  const p = pecaPorSlug(slug);
  return p && p.grupo === grupoPorSlug(grupo) ? p : null;
}

const ondeLoja = (p: Peca) => {
  const nomes = [...new Set(p.lojas.map((l) => l.ponto?.nome ?? l.nome))];
  return nomes.length === 1 ? `na loja ${nomes[0]}` : nomes.length ? `em ${nomes.length} lojas` : "";
};

function descricao(p: Peca) {
  const quem = p.personagem ? ` para ${p.personagem}` : "";
  const preco = p.preco != null ? ` por $${formatarNumero(p.preco)}` : "";
  const onde = ondeLoja(p);
  return `${p.nome} (${p.tipo.toLowerCase()}) no GTA 6: ${p.grupo.singular.toLowerCase()}${quem}${onde ? ` vendida ${onde}` : ""}${preco}. Veja a foto e onde fica a loja no mapa de Leonida.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await achar(params);
  if (!p) return {};
  return {
    title: `${p.nome}: ${p.tipo.toLowerCase()} do GTA 6${p.preco != null ? ` ($${formatarNumero(p.preco)})` : ""}`,
    description: descricao(p),
    alternates: { canonical: urlPeca(p) },
    openGraph: p.foto ? { images: [{ url: midia(`/pecas/g/${p.foto}.webp`), width: 256, height: 256 }] } : undefined,
  };
}

export default async function PaginaPeca({ params }: Props) {
  const p = await achar(params);
  if (!p) notFound();
  const parecidas = PECAS.filter((o) => o !== p && o.grupo === p.grupo && o.tipo === p.tipo && (!p.personagem || !o.personagem || o.personagem === p.personagem)).slice(0, 12);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Roupas", item: `${SITE.url}/roupas` },
      { "@type": "ListItem", position: 2, name: p.grupo.nome, item: `${SITE.url}/roupas/${p.grupo.slug}` },
      { "@type": "ListItem", position: 3, name: p.nome, item: `${SITE.url}${urlPeca(p)}` },
    ],
  };

  return (
    <Pagina>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="migalhas">
        <Link prefetch={false} href="/roupas">Roupas</Link> › <Link prefetch={false} href={`/roupas/${p.grupo.slug}`}>{p.grupo.nome}</Link>
        {!grupoListaTudo(p.grupo) && (
          <>
            {" "}
            › <Link prefetch={false} href={urlTipo(p.grupo, p.tipo)}>{p.tipo}</Link>
          </>
        )}
      </p>
      <div className="peca-topo">
        {p.foto ? (
          <img className="peca-topo__foto" src={midia(`/pecas/g/${p.foto}.webp`)} alt={p.nome} width={256} height={256} />
        ) : (
          <span className="peca-topo__foto peca-card__foto--vazia" aria-hidden>
            <Shirt size={40} />
          </span>
        )}
        <div>
          <h1>{p.nome}</h1>
          <p className="peca-topo__sub">
            {p.tipo} · {p.grupo.singular}
            {p.personagem && <span className={`selo-personagem p-${p.personagem[0]}`}>{p.personagem}</span>}
          </p>
        </div>
      </div>

      <dl className="ficha-campos ficha-peca">
        <div>
          <dt>Preço</dt>
          <dd>{p.preco != null ? <span className="peca-preco">${formatarNumero(p.preco)}</span> : "Não informado"}</dd>
        </div>
        <div>
          <dt>Para</dt>
          <dd>{p.personagem ?? "Jason e Lucia"}</dd>
        </div>
      </dl>
      <div className="botoes-linha">
        <BotaoTenho slug={p.slug} />
        <BotaoOutfit slug={p.slug} grupo={p.grupo.tag} tipo={p.tipo} />
      </div>

      <h2>Onde comprar</h2>
      {p.lojas.length ? (
        <ul className="lista-lojas">
          {p.lojas.map((l, i) => {
            const nome = l.ponto?.nome ?? l.nome;
            const onde = [l.ponto?.bairro, l.ponto?.regiao].filter(Boolean).join(", ");
            return (
              <li key={i}>
                <span>
                  <b>{l.ponto?.temPagina ? <Link prefetch={false} href={`/local/${l.ponto.slug}`}>{nome}</Link> : nome}</b>
                  <small>
                    {l.estilo}
                    {onde && ` · ${onde}`}
                  </small>
                </span>
                {l.ponto && (
                  <Link prefetch={false} className="btn btn-mini" href={`/?p=${l.ponto.slug}`}>
                    <Map size={16} aria-hidden /> Ver no mapa
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="dica">Ainda não sabemos em qual loja esta peça é vendida.</p>
      )}

      {parecidas.length > 0 && (
        <>
          <h2>
            Mais {p.grupo.nome.toLowerCase()}: {p.tipo.toLowerCase()}
          </h2>
          <div className="grade-pecas">
            {parecidas.map((o) => (
              <CartaoPeca key={o.slug} p={{ ...o, href: urlPeca(o) }} />
            ))}
          </div>
          <p>
            {grupoListaTudo(p.grupo) ? (
              <Link prefetch={false} href={`/roupas/${p.grupo.slug}`}>Ver todos os itens de {p.grupo.nome.toLowerCase()}</Link>
            ) : (
              <Link prefetch={false} href={urlTipo(p.grupo, p.tipo)}>Ver todos: {p.tipo.toLowerCase()}</Link>
            )}
          </p>
        </>
      )}

      <p className="fonte-dados">
        Peça, foto, preço e lojas:{" "}
        <a href="https://gtafits.com/pt-br/items" target="_blank" rel="noopener noreferrer">
          GTAFits <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado).
      </p>
    </Pagina>
  );
}
