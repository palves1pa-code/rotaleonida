import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, ListChecks, Map } from "lucide-react";
import { IconeCategoria } from "@/components/IconeCategoria";
import { Pagina } from "@/components/Pagina";
import { JsonLd, absoluta, trilha } from "@/components/JsonLd";
import { MarcarAchado } from "@/components/guia/MarcarAchado";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { CATEGORIAS_GUIA } from "@/lib/guias";
import {
  condado,
  fichaDoItem,
  fotosDoItem,
  itemPorSlug,
  itemRico,
  localDoItem,
  metros,
  urlItem,
  urlItemEn,
  vizinhosDoItem,
  vizinhosNaLista,
} from "@/lib/itens";
import { SITE } from "@/lib/site";
import { BlocoColecao } from "@/components/colecao/BlocoColecao";
import { tipoNoTitulo } from "@/lib/colecoes";
import type { Ponto } from "@/lib/tipos";

// Uma página por colecionável/atividade, gerada na primeira visita e guardada em cache (ISR).
// Renderizada a cada pedido e guardada só no CDN (cabeçalho em next.config.ts): milhares de páginas
// em ISR estouravam a cota de escritas da Vercel, que zera a cada deploy.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

function resumo(p: Ponto) {
  const f = fichaDoItem(p);
  const cat = CATEGORIA_POR_ID[p.categoria];
  const lugar = `${localDoItem(p)}${condado(p) ? `, condado de ${condado(p)}` : ""}`;
  if (f?.onde) return `${p.nome} (${cat.singular.toLowerCase()}) fica em ${lugar}. ${f.onde}`;
  return `${p.nome} (${cat.singular.toLowerCase()}) fica em ${lugar}, em Leonida. Veja a posição exata no mapa interativo e marque quando achar.`;
}
/** Título como as pessoas buscam: nome, tipo (coleção ou categoria) e região */
function tituloItem(p: Ponto) {
  const nome = p.nome ?? "";
  const tipo = tipoNoTitulo(p, nome, false, CATEGORIA_POR_ID[p.categoria].singular.toLowerCase());
  const regiao = p.regiao ? ` – ${p.regiao}` : "";
  return `${nome}${tipo ? ` (${tipo})` : ""}: onde fica no GTA 6${regiao}`;
}
const cortar = (t: string, n = 158) => (t.length <= n ? t : t.slice(0, t.lastIndexOf(" ", n - 1)) + "…");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = itemPorSlug(slug);
  if (!p) return {};
  const fotos = fotosDoItem(p);
  return {
    title: tituloItem(p),
    description: cortar(resumo(p)),
    alternates: { canonical: urlItem(p), languages: { "pt-BR": urlItem(p), en: urlItemEn(p) } },
    robots: itemRico(p) ? undefined : { index: false, follow: true },
    openGraph: fotos.length
      ? { title: tituloItem(p), images: [{ url: fotos[0], width: 800, height: 450, alt: p.nome ?? "" }] }
      : undefined,
  };
}

export default async function PaginaItem({ params }: Props) {
  const { slug } = await params;
  const p = itemPorSlug(slug);
  if (!p) notFound();
  const cat = CATEGORIA_POR_ID[p.categoria];
  const f = fichaDoItem(p);
  const fotos = fotosDoItem(p);
  const temGuia = CATEGORIAS_GUIA.some((c) => c.id === p.categoria);
  const { mesma, outras } = vizinhosDoItem(p, 6);
  const { anterior, proximo, posicao, total } = vizinhosNaLista(p);
  const urlCat = temGuia ? `/guia/${cat.id}` : `/categoria/${cat.id}`;
  const nome = p.nome ?? cat.singular;

  return (
    <Pagina>
      <JsonLd
        dados={[
          trilha([[temGuia ? "Guias" : "Categorias", temGuia ? "/guias" : "/categorias"], [cat.nome, urlCat], [nome]]),
          {
            "@type": "WebPage",
            name: tituloItem(p),
            description: resumo(p),
            url: `${SITE.url}${urlItem(p)}`,
            inLanguage: "pt-BR",
            about: { "@type": "VideoGame", name: "Grand Theft Auto VI" },
            ...(fotos.length ? { primaryImageOfPage: { "@type": "ImageObject", url: absoluta(fotos[0]), width: 800, height: 450 } } : {}),
          },
        ]}
      />
      <p className="migalhas">
        {temGuia ? <Link prefetch={false} href="/guias">Guias</Link> : <Link prefetch={false} href="/categorias">Categorias</Link>} › <Link prefetch={false} href={urlCat}>{cat.nome}</Link> ›{" "}
        {nome}
      </p>
      <h1>{nome}: onde fica</h1>
      <p style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <IconeCategoria id={p.categoria} /> {cat.singular} em {localDoItem(p)}
        {condado(p) && <> · condado de {condado(p)}</>} · {posicao} de {total}
      </p>

      {f?.onde ? (
        <p className={`item-onde${/\n/.test(f.onde) ? " item-texto-livre" : ""}`}>{f.onde}</p>
      ) : (
        <p className="item-onde">
          Fica em {localDoItem(p)}
          {condado(p) ? `, no condado de ${condado(p)}` : ""}. Abra no mapa para ver a posição exata.
        </p>
      )}

      <div className="item-acoes">
        <Link prefetch={false} className="btn btn-principal" href={`/?p=${p.slug}`}>
          <Map size={16} aria-hidden /> Ver no mapa
        </Link>
        <MarcarAchado id={p.id} />
      </div>

      {fotos.length > 0 && (
        <div className="item-fotos">
          {fotos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} width={800} height={450} loading={i ? "lazy" : "eager"} alt={`${nome}, ${cat.singular.toLowerCase()} no GTA 6 (foto ${i + 1})`} />
          ))}
        </div>
      )}

      <h2>Detalhes</h2>
      <dl className="ficha">
        <dt>Tipo</dt>
        <dd>
          <Link prefetch={false} href={urlCat}>{cat.singular}</Link>
        </dd>
        {(f?.ficha ?? []).map(([k, v]) => (
          <div key={k} style={{ display: "contents" }}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        {p.bairro && (
          <>
            <dt>Bairro</dt>
            <dd>{p.bairro}</dd>
          </>
        )}
        <dt>Região</dt>
        <dd>{p.regiao ?? "Leonida"}</dd>
        {condado(p) && (
          <>
            <dt>Condado</dt>
            <dd>{condado(p)}</dd>
          </>
        )}
        <dt>Coordenadas no jogo</dt>
        <dd>
          x {Math.round(p.coords.x)}, y {Math.round(p.coords.y)}
        </dd>
      </dl>
      {cat.oQueFazer && <p className="dica">{cat.oQueFazer}</p>}

      <BlocoColecao p={p} en={false} nomeCategoria={cat.nome} />

      {mesma.length > 0 && (
        <>
          <h2>Mais {cat.nome.toLowerCase()} perto daqui</h2>
          <ul className="lista-locais item-perto">
            {mesma.map(({ o, d }) => (
              <li key={o.id}>
                <Link prefetch={false} href={urlItem(o)}>{o.nome}</Link> <small>· {localDoItem(o)} · a {metros(d)}</small>
              </li>
            ))}
          </ul>
        </>
      )}
      {outras.length > 0 && (
        <>
          <h2>O que mais tem por perto</h2>
          <ul className="lista-locais item-perto">
            {outras.map(({ o, d }) => (
              <li key={o.id}>
                <Link prefetch={false} href={urlItem(o)}>{o.nome}</Link> <small>· {CATEGORIA_POR_ID[o.categoria].singular} · a {metros(d)}</small>
              </li>
            ))}
          </ul>
        </>
      )}

      <nav className="item-navegacao" aria-label={`Outros ${cat.nome.toLowerCase()}`}>
        {anterior ? (
          <Link prefetch={false} className="chip" href={urlItem(anterior)}>
            <ChevronLeft size={16} aria-hidden /> {anterior.nome}
          </Link>
        ) : (
          <span />
        )}
        {proximo && (
          <Link prefetch={false} className="chip" href={urlItem(proximo)}>
            {proximo.nome} <ChevronRight size={16} aria-hidden />
          </Link>
        )}
      </nav>
      {temGuia && (
        <p>
          <Link prefetch={false} className="chip" href={`/guia/${cat.id}`}>
            <ListChecks size={16} aria-hidden /> Checklist com todos os {cat.nome.toLowerCase()}
          </Link>
        </p>
      )}
      <p className="troca-idioma">
        <Link prefetch={false} href={urlItemEn(p)} hrefLang="en">
          Read in English
        </Link>
      </p>
      <p className="fonte-dados">
        Distâncias aproximadas, em linha reta. Fonte da localização:{" "}
        {f?.link ? (
          <a href={f.link} target="_blank" rel="noopener noreferrer">
            Map Genie
          </a>
        ) : (
          "Map Genie"
        )}
        , traduzido pela Rota Leonida.
      </p>
    </Pagina>
  );
}
