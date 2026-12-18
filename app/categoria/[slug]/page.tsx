import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, trilha } from "@/components/JsonLd";
import { fotosDoItem, temItem, urlItem } from "@/lib/itens";
import { urlFoto } from "@/lib/site";
import type { Ponto } from "@/lib/tipos";
import { notFound } from "next/navigation";
import { Map } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { CATEGORIAS, CATEGORIA_POR_ID, GRUPO_POR_ID } from "@/lib/categorias";
import { agruparPorRegiao, pontosDaCategoria } from "@/lib/dados";
import { CATEGORIAS_GUIA } from "@/lib/guias";
import { formatarNumero } from "@/lib/texto";
import type { CategoriaId } from "@/lib/tipos";

export const dynamicParams = false;

/** Miniatura para a lista: foto do item (Map Genie) ou do local (gtadb) */
function fotoDaLista(p: Ponto): string | null {
  if (temItem(p)) return fotosDoItem(p)[0] ?? null;
  const f = p.fotos?.find((x) => x.tipo === "jogo");
  return f ? urlFoto(f.arquivo) : null;
}
export const generateStaticParams = () => CATEGORIAS.filter((c) => pontosDaCategoria(c.id).length > 0).map((c) => ({ slug: c.id }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = CATEGORIA_POR_ID[slug as CategoriaId];
  if (!c) return {};
  const n = pontosDaCategoria(c.id).length;
  return {
    title: `${c.nome} em Leonida: mapa com ${formatarNumero(n)} locais`,
    description: `${c.oQueFazer ?? GRUPO_POR_ID[c.grupo].descricao} Veja os ${formatarNumero(n)} locais no mapa interativo, por região, com o lugar real na Flórida.`,
    alternates: { canonical: `/categoria/${c.id}` },
  };
}

export default async function PaginaCategoria({ params }: Props) {
  const { slug } = await params;
  const c = CATEGORIA_POR_ID[slug as CategoriaId];
  if (!c) notFound();
  const pontos = pontosDaCategoria(c.id);
  const comNome = pontos.filter((p) => p.nome).sort((a, b) => a.nome!.localeCompare(b.nome!, "pt-BR"));
  const semNome = pontos.length - comNome.length;
  const regioes = agruparPorRegiao(comNome);

  return (
    <Pagina>
      <JsonLd dados={trilha([["Categorias", "/categorias"], [c.nome]])} />
      <p className="migalhas">
        <Link prefetch={false} href="/categorias">Categorias</Link> › {c.nome}
      </p>
      <h1>{c.nome} em Leonida</h1>
      <p>
        {c.oQueFazer ?? GRUPO_POR_ID[c.grupo].descricao} São <strong>{formatarNumero(pontos.length)}</strong> locais mapeados nesta categoria
        {semNome > 0 && <>, {formatarNumero(semNome)} deles ainda sem nome conhecido no jogo</>}.
      </p>
      <p>
        <Link prefetch={false} className="btn btn-principal" href={`/?categoria=${c.id}`}>
          <Map size={16} aria-hidden /> Ver só {c.nome.toLowerCase()} no mapa
        </Link>{" "}
        {CATEGORIAS_GUIA.some((x) => x.id === c.id) && (
          <Link prefetch={false} className="chip" href={`/guia/${c.id}`}>
            Abrir o guia em checklist
          </Link>
        )}
      </p>

      {regioes.map(([regiao, lista]) => (
        <section key={regiao}>
          <h2>
            {regiao} ({formatarNumero(lista.length)})
          </h2>
          <ul className="lista-fotos">
            {lista.map((p) => {
              const foto = fotoDaLista(p);
              return (
                <li key={p.id}>
                  <Link href={p.temPagina ? `/local/${p.slug}` : temItem(p) ? urlItem(p) : `/?p=${p.slug}`} prefetch={false}>
                    {foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={foto} alt="" width={160} height={90} loading="lazy" decoding="async" />
                    ) : (
                      <span className="lista-fotos__sem" aria-hidden />
                    )}
                    <span>
                      <b>{p.nome}</b>
                      {p.bairro && <small>{p.bairro}</small>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {comNome.length === 0 && <p>Os locais desta categoria ainda não têm nome no jogo. Explore pelo mapa.</p>}
    </Pagina>
  );
}
