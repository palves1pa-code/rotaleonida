import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaginaEn } from "@/components/PaginaEn";
import { ConteudoColecao } from "@/components/colecao/ConteudoColecao";
import { COLECOES, colecaoPorSlugEn, urlColecao, urlColecaoEn } from "@/lib/colecoes";
import { fotosDoItem } from "@/lib/itens";

export const dynamicParams = false;
export const generateStaticParams = () => COLECOES.map((c) => ({ slug: c.slugEn }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = colecaoPorSlugEn((await params).slug);
  if (!c) return {};
  const titulo = `All ${c.itens.length} ${c.nomeEn} in GTA 6: locations and map`;
  const foto = c.itens.map((p) => fotosDoItem(p)[0]).find(Boolean);
  return {
    title: titulo,
    description: `Where to find every ${c.tipoEn} in GTA 6: ${c.itens.length} locations with photos, a map and a route through all of them.`,
    alternates: { canonical: urlColecaoEn(c), languages: { "pt-BR": urlColecao(c), en: urlColecaoEn(c) } },
    openGraph: { locale: "en_US", title: titulo, ...(foto ? { images: [{ url: foto, width: 800, height: 450 }] } : {}) },
  };
}

export default async function CollectionPage({ params }: Props) {
  const c = colecaoPorSlugEn((await params).slug);
  if (!c) notFound();
  return (
    <PaginaEn pt={urlColecao(c)}>
      <ConteudoColecao c={c} en />
    </PaginaEn>
  );
}
