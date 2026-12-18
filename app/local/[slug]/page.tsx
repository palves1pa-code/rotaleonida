import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, trilha } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { ExternalLink, Map } from "lucide-react";
import { IconeCategoria } from "@/components/IconeCategoria";
import { Pagina } from "@/components/Pagina";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { PONTOS, cidadeReal, cidadesReais, pontoPorSlug } from "@/lib/dados";
import { Comparativo } from "@/components/Comparativo";

const slugCidade = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
import { SITE } from "@/lib/site";
import type { Ponto } from "@/lib/tipos";

// Uma página estática por ponto com nome. Pontos sem nome existem só no mapa.
// Geradas na primeira visita e guardadas em cache (ISR), em vez de no build:
// pré-gerar milhares de páginas enchia o armazenamento de deploys da Vercel.
// Renderizada a cada pedido e guardada só no CDN (cabeçalho em next.config.ts): milhares de páginas
// em ISR estouravam a cota de escritas da Vercel, que zera a cada deploy.
export const dynamic = "force-dynamic";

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
    title: p.lugarReal?.nome
      ? `${p.nome} no GTA 6: inspirado em ${p.lugarReal.nome}`
      : `${p.nome}: onde fica em ${p.bairro ?? p.regiao ?? "Leonida"}`,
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
  const cidadeNome = cidadeReal(p);
  // só cidades com página própria (as que têm 3+ lugares)
  const cidade = cidadeNome && cidadesReais().some((c) => c.nome === cidadeNome) ? cidadeNome : null;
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
      <JsonLd dados={trilha([["Categorias", "/categorias"], [cat.nome, `/categoria/${cat.id}`], [p.nome ?? cat.singular]])} />
      <p className="migalhas">
        <Link prefetch={false} href="/categorias">Categorias</Link> › <Link prefetch={false} href={`/categoria/${cat.id}`}>{cat.nome}</Link> › {p.nome}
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
              Fonte: {cat.fonteOQueFazer.titulo}
              {cat.fonteOQueFazer.url.includes("fandom.com") ? " (CC BY-SA)" : ""}
            </a>
          )}
        </div>
      )}
      <p>
        <Link prefetch={false} className="btn btn-principal" href={`/?p=${p.slug}`}>
          <Map size={16} aria-hidden /> Ver no mapa
        </Link>
      </p>

      {(p.fotos.length > 0 || (real?.lat && real?.lng)) && (
        <section>
          <h2>Jogo × vida real</h2>
          <Comparativo ponto={p} grande />
          {real?.lat && real?.lng && (
            <figure className="mapa-real">
              <iframe
                title={`Localização real: ${[real.nome, real.endereco].filter(Boolean).join(", ")}`}
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${real.lng - 0.004},${real.lat - 0.0025},${real.lng + 0.004},${real.lat + 0.0025}&layer=mapnik&marker=${real.lat},${real.lng}`}
                loading="lazy"
              />
              <figcaption>
                {real.nome ?? "Local real"}, Flórida. Mapa ©{" "}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                  colaboradores do OpenStreetMap
                </a>
              </figcaption>
            </figure>
          )}
          {cidade && (
            <p>
              <Link prefetch={false} href={`/inspirado-em/${slugCidade(cidade)}`}>Mais lugares de {cidade} no GTA 6 →</Link>
            </p>
          )}
        </section>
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
                <Link prefetch={false} href={`/local/${v.slug}`}>{v.nome}</Link> <small>· {CATEGORIA_POR_ID[v.categoria].singular}</small>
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
