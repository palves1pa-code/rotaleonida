import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, ListChecks, Map } from "lucide-react";
import { IconeCategoria } from "@/components/IconeCategoria";
import { PaginaEn } from "@/components/PaginaEn";
import { JsonLd, absoluta, trilha } from "@/components/JsonLd";
import { MarcarAchado } from "@/components/guia/MarcarAchado";
import { CATEGORIAS_GUIA } from "@/lib/guias";
import {
  fichaDoItem,
  fichaEn,
  fotosDoItem,
  itemPorSlugEn,
  itemRico,
  meters,
  nomeCategoriaEn,
  singularEn,
  urlItem,
  urlItemEn,
  vizinhosDoItem,
  vizinhosNaLista,
  emIngles,
} from "@/lib/itens";
import { SITE } from "@/lib/site";
import { BlocoColecao } from "@/components/colecao/BlocoColecao";
import { tipoNoTitulo } from "@/lib/colecoes";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import type { Ponto } from "@/lib/tipos";

// Renderizada a cada pedido e guardada só no CDN (cabeçalho em next.config.ts): milhares de páginas
// em ISR estouravam a cota de escritas da Vercel, que zera a cada deploy.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const lugar = (p: Ponto) => [...new Set([p.bairro, p.regiao].filter(Boolean))].join(", ") || "Leonida";
const county = (p: Ponto) => (p.condado ? p.condado.replace(/ County$/, "") + " County" : null);

function resumo(p: Ponto) {
  const en = fichaEn(p);
  const onde = `${lugar(p)}${county(p) ? `, ${county(p)}` : ""}`;
  const tipo = singularEn(p.categoria).toLowerCase();
  if (en.onde && !/\n/.test(en.onde)) return `${en.nome} (${tipo}) is in ${onde}. ${en.onde}`;
  return `${en.nome} (${tipo}) is in ${onde}, Leonida. See the exact spot on the interactive map and mark it as found.`;
}
/** Title the way people search: name, type (collection or category) and area */
function tituloItem(p: Ponto) {
  const nome = fichaEn(p).nome;
  const tipo = tipoNoTitulo(p, nome, true, singularEn(p.categoria).toLowerCase());
  const regiao = p.regiao ? ` – ${p.regiao}` : "";
  return `${nome}${tipo ? ` (${tipo})` : ""} location in GTA 6${regiao}`;
}
const cortar = (t: string, n = 158) => (t.length <= n ? t : t.slice(0, t.lastIndexOf(" ", n - 1)) + "…");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = itemPorSlugEn(slug);
  if (!p) return {};
  const en = fichaEn(p);
  const fotos = fotosDoItem(p);
  const titulo = tituloItem(p);
  return {
    title: titulo,
    description: cortar(resumo(p)),
    alternates: { canonical: urlItemEn(p), languages: { "pt-BR": urlItem(p), en: urlItemEn(p) } },
    robots: itemRico(p) ? undefined : { index: false, follow: true },
    openGraph: {
      locale: "en_US",
      title: titulo,
      ...(fotos.length ? { images: [{ url: fotos[0], width: 800, height: 450, alt: en.nome }] } : {}),
    },
  };
}

export default async function PaginaItemEn({ params }: Props) {
  const { slug } = await params;
  const p = itemPorSlugEn(slug);
  if (!p) notFound();
  const en = fichaEn(p);
  const fotos = fotosDoItem(p);
  const link = fichaDoItem(p)?.link;
  const cat = nomeCategoriaEn(p.categoria);
  const tipo = singularEn(p.categoria);
  const temGuia = CATEGORIAS_GUIA.some((c) => c.id === p.categoria);
  const { mesma, outras } = vizinhosDoItem(p, 6);
  const { anterior, proximo, posicao, total } = vizinhosNaLista(p);
  const urlCat = temGuia ? `/en/guide/${p.categoria}` : "/en/guides";
  const nomeEn = (o: Ponto) => fichaEn(o).nome;

  return (
    <PaginaEn pt={urlItem(p)}>
      <JsonLd
        dados={[
          trilha([["Checklists", "/en/guides"], [cat, urlCat], [en.nome]]),
          {
            "@type": "WebPage",
            name: tituloItem(p),
            description: resumo(p),
            url: `${SITE.url}${urlItemEn(p)}`,
            inLanguage: "en",
            about: { "@type": "VideoGame", name: "Grand Theft Auto VI" },
            ...(fotos.length ? { primaryImageOfPage: { "@type": "ImageObject", url: absoluta(fotos[0]), width: 800, height: 450 } } : {}),
          },
        ]}
      />
      <p className="migalhas">
        <Link prefetch={false} href="/en/guides">Checklists</Link> › <Link prefetch={false} href={urlCat}>{cat}</Link> › {en.nome}
      </p>
      <h1>{en.nome}: location</h1>
      <p style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <IconeCategoria id={p.categoria} /> {tipo} in {lugar(p)}
        {county(p) && <> · {county(p)}</>} · {posicao} of {total}
      </p>

      <p className={`item-onde${en.onde && /\n/.test(en.onde) ? " item-texto-livre" : ""}`}>
        {en.onde ?? `It is in ${lugar(p)}${county(p) ? `, ${county(p)}` : ""}. Open the map to see the exact spot.`}
      </p>

      <div className="item-acoes">
        <Link prefetch={false} className="btn btn-principal" href={`/?p=${p.slug}&lang=en`}>
          <Map size={16} aria-hidden /> Show on map
        </Link>
        <MarcarAchado id={p.id} textos={["Mark as found", "Found"]} />
      </div>

      {fotos.length > 0 && (
        <div className="item-fotos">
          {fotos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} width={800} height={450} loading={i ? "lazy" : "eager"} alt={`${en.nome}, ${tipo.toLowerCase()} in GTA 6 (photo ${i + 1})`} />
          ))}
        </div>
      )}

      <h2>Details</h2>
      <dl className="ficha">
        <dt>Type</dt>
        <dd>{temGuia ? <Link prefetch={false} href={urlCat}>{tipo}</Link> : tipo}</dd>
        {en.ficha.map(([k, v]) => (
          <div key={k} style={{ display: "contents" }}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        {p.bairro && (
          <>
            <dt>Neighborhood</dt>
            <dd>{p.bairro}</dd>
          </>
        )}
        <dt>Area</dt>
        <dd>{p.regiao ?? "Leonida"}</dd>
        {county(p) && (
          <>
            <dt>County</dt>
            <dd>{county(p)}</dd>
          </>
        )}
        <dt>In-game coordinates</dt>
        <dd>
          x {Math.round(p.coords.x)}, y {Math.round(p.coords.y)}
        </dd>
      </dl>

      {emIngles(CATEGORIA_POR_ID[p.categoria].oQueFazer) && <p className="dica">{emIngles(CATEGORIA_POR_ID[p.categoria].oQueFazer)}</p>}

      <BlocoColecao p={p} en nomeCategoria={cat} />

      {mesma.length > 0 && (
        <>
          <h2>More {cat.toLowerCase()} nearby</h2>
          <ul className="lista-locais item-perto">
            {mesma.map(({ o, d }) => (
              <li key={o.id}>
                <Link prefetch={false} href={urlItemEn(o)}>{nomeEn(o)}</Link> <small>· {lugar(o)} · {meters(d)} away</small>
              </li>
            ))}
          </ul>
        </>
      )}
      {outras.length > 0 && (
        <>
          <h2>What else is nearby</h2>
          <ul className="lista-locais item-perto">
            {outras.map(({ o, d }) => (
              <li key={o.id}>
                <Link prefetch={false} href={urlItemEn(o)}>{nomeEn(o)}</Link> <small>· {singularEn(o.categoria)} · {meters(d)} away</small>
              </li>
            ))}
          </ul>
        </>
      )}

      <nav className="item-navegacao" aria-label={`More ${cat.toLowerCase()}`}>
        {anterior ? (
          <Link prefetch={false} className="chip" href={urlItemEn(anterior)}>
            <ChevronLeft size={16} aria-hidden /> {nomeEn(anterior)}
          </Link>
        ) : (
          <span />
        )}
        {proximo && (
          <Link prefetch={false} className="chip" href={urlItemEn(proximo)}>
            {nomeEn(proximo)} <ChevronRight size={16} aria-hidden />
          </Link>
        )}
      </nav>
      {temGuia && (
        <p>
          <Link prefetch={false} className="chip" href={urlCat}>
            <ListChecks size={16} aria-hidden /> Checklist with every {tipo.toLowerCase()}
          </Link>
        </p>
      )}
      <p className="fonte-dados">
        Straight-line distances, approximate. Location source:{" "}
        {link ? (
          <a href={link} target="_blank" rel="noopener noreferrer">
            Map Genie
          </a>
        ) : (
          "Map Genie"
        )}
        .
      </p>
    </PaginaEn>
  );
}
