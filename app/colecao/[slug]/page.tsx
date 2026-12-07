import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/Pagina";
import { ConteudoColecao } from "@/components/colecao/ConteudoColecao";
import { COLECOES, colecaoPorSlug, urlColecao, urlColecaoEn } from "@/lib/colecoes";
import { fotosDoItem } from "@/lib/itens";

export const dynamicParams = false;
export const generateStaticParams = () => COLECOES.map((c) => ({ slug: c.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = colecaoPorSlug((await params).slug);
  if (!c) return {};
  const titulo = `${c.nome} do GTA 6: onde encontrar os ${c.itens.length}`;
  const foto = c.itens.map((p) => fotosDoItem(p)[0]).find(Boolean);
  return {
    title: titulo,
    description: `${c.intro.slice(0, 120).replace(/\s\S*$/, "")}… Lista com foto, mapa e rota por todos.`,
    alternates: { canonical: urlColecao(c), languages: { "pt-BR": urlColecao(c), en: urlColecaoEn(c) } },
    openGraph: { title: titulo, ...(foto ? { images: [{ url: foto, width: 800, height: 450 }] } : {}) },
  };
}

export default async function PaginaColecao({ params }: Props) {
  const c = colecaoPorSlug((await params).slug);
  if (!c) notFound();
  return (
    <Pagina>
      <ConteudoColecao c={c} en={false} />
    </Pagina>
  );
}
