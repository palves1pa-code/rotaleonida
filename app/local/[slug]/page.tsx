import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Map } from "lucide-react";
import { IconeCategoria } from "@/components/IconeCategoria";
import { Pagina } from "@/components/Pagina";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { PONTOS, pontoPorSlug, pontosComPagina } from "@/lib/dados";
import { SITE, urlFoto } from "@/lib/site";
import type { Ponto } from "@/lib/tipos";

// Uma página estática por ponto com nome. Pontos sem nome existem só no mapa.
export const dynamicParams = false;
export const generateStaticParams = () => pontosComPagina().map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

const onde = (p: Ponto) => [p.bairro, p.regiao].filter(Boolean).join(", ") || "Leonida";

function descricaoPadrao(p: Ponto) {
  const cat = CATEGORIA_POR_ID[p.categoria];
  const base = `${p.nome} fica em ${onde(p)}, Leonida (${cat.singular.toLowerCase()}).`;
  const real = p.lugarReal?.nome
    ? ` É inspirado em ${p.lugarReal.nome}${p.lugarReal.endereco ? `, ${p.lugarReal.endereco}` : ""}.`
    : p.lugarReal?.endereco
      ? ` Na vida real, corresponde a ${p.lugarReal.endereco}.`
      : "";
  return base + real;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = pontoPorSlug(slug);
  if (!p || !p.temPagina) return {};
  return {
    title: `${p.nome}: onde fica em ${p.bairro ?? p.regiao ?? "Leonida"}`,
    description: p.descricao ?? descricaoPadrao(p),
    alternates: { canonical: `/local/${p.slug}` },
  };
}

export default async function PaginaLocal({ params }: Props) {
  const { slug } = await params;
  const p = pontoPorSlug(slug);
  if (!p || !p.temPagina) notFound();
  const cat = CATEGORIA_POR_ID[p.categoria];
  const vizinhos = PONTOS.filter((o) => o.temPagina && o.id !== p.id && o.bairro && o.bairro === p.bairro).slice(0, 12);
  const fotos = p.fotos.map((f) => ({ ...f, src: urlFoto(f.arquivo) })).filter((f) => f.src);
  const real = p.lugarReal;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: p.nome,
    description: p.descricao ?? descricaoPadrao(p),
    url: `${SITE.url}/local/${p.slug}`,
    containedInPlace: { "@type": "Place", name: onde(p) },
  };

  return (
    <Pagina>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="migalhas">
        <Link href="/categorias">Categorias</Link> › <Link href={`/categoria/${cat.id}`}>{cat.nome}</Link> › {p.nome}
      </p>
      <h1>{p.nome}</h1>
      <p style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <IconeCategoria id={p.categoria} /> {cat.singular} em {onde(p)}
      </p>
      <p>{p.descricao ?? descricaoPadrao(p)}</p>
      {cat.oQueFazer && (
        <div className="o-que-fazer-bloco">
          <span className="rotulo-placa">O que fazer aqui</span>
          <p>{cat.oQueFazer}</p>
          {cat.fonteOQueFazer && (
            <a href={cat.fonteOQueFazer.url} target="_blank" rel="noopener noreferrer" className="fonte-link">
              Fonte: {cat.fonteOQueFazer.titulo} (CC BY-SA)
            </a>
          )}
        </div>
      )}
      <p>
        <Link className="btn btn-principal" href={`/?p=${p.slug}`}>
          <Map size={16} aria-hidden /> Ver no mapa
        </Link>
      </p>

      {fotos.length > 0 && (
        <div className="cartao-fotos" style={{ maxWidth: 640 }}>
          {fotos.map((f) => (
            <figure key={f.arquivo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src!} alt={`${p.nome}: ${f.tipo === "jogo" ? "no jogo" : "na vida real"}`} loading="lazy" />
              <figcaption>{f.tipo === "jogo" ? "No jogo" : "Na vida real"} · gtadb.org (CC BY 4.0)</figcaption>
            </figure>
          ))}
        </div>
      )}

      <h2>Detalhes</h2>
      <dl className="ficha">
        <dt>Tipo</dt>
        <dd>{cat.singular}</dd>
        {p.rua && (
          <>
            <dt>Rua</dt>
            <dd>{p.rua}</dd>
          </>
        )}
        {p.bairro && (
          <>
            <dt>Bairro</dt>
            <dd>{p.bairro}</dd>
          </>
        )}
        <dt>Região</dt>
        <dd>{p.regiao ?? "Leonida"}</dd>
        {p.condado && (
          <>
            <dt>Condado</dt>
            <dd>{p.condado.replace(/ County$/, "")}</dd>
          </>
        )}
        {p.status.interior && (
          <>
            <dt>Interior</dt>
            <dd>Dá para entrar</dd>
          </>
        )}
        {real && (
          <>
            <dt>Inspirado em (vida real)</dt>
            <dd>
              {[real.nome, real.endereco].filter(Boolean).join(", ")}{" "}
              {p.status.demolido && "(demolido) "}
              {p.status.fechado && "(fechado) "}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([real.nome, real.endereco].filter(Boolean).join(", "))}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Maps <ExternalLink size={12} aria-hidden />
              </a>
            </dd>
          </>
        )}
        <dt>Coordenadas no jogo</dt>
        <dd>
          x {Math.round(p.coords.x)}, y {Math.round(p.coords.y)}
        </dd>
      </dl>
      {p.status.naoConfirmado && <p className="dica">A identificação deste local ainda não foi confirmada pela comunidade.</p>}

      {vizinhos.length > 0 && (
        <>
          <h2>Perto daqui, em {p.bairro}</h2>
          <ul className="lista-locais">
            {vizinhos.map((v) => (
              <li key={v.id}>
                <Link href={`/local/${v.slug}`}>{v.nome}</Link> <small>· {CATEGORIA_POR_ID[v.categoria].singular}</small>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="dica" style={{ marginTop: 24 }}>
        Fonte: GTA VI Mapping Community / gtadb.org (CC BY 4.0).
      </p>
    </Pagina>
  );
}
