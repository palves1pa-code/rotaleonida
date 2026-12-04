import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaginaEn } from "@/components/PaginaEn";
import { ConteudoDica } from "@/components/ConteudoDica";
import { DICAS, dicaPorSlugEn, urlDica } from "@/lib/dicas";

export const dynamicParams = false;
export const generateStaticParams = () => DICAS.map((d) => ({ slug: d.slugEn }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = dicaPorSlugEn((await params).slug);
  if (!d) return {};
  return {
    title: d.titulo.en,
    description: d.descricao.en,
    alternates: { canonical: urlDica(d, "en"), languages: { "pt-BR": urlDica(d, "pt"), en: urlDica(d, "en") } },
    openGraph: { type: "article", locale: "en_US", title: d.titulo.en, description: d.descricao.en },
  };
}

export default async function TipEn({ params }: Props) {
  const d = dicaPorSlugEn((await params).slug);
  if (!d) notFound();
  return (
    <PaginaEn pt={urlDica(d, "pt")}>
      <ConteudoDica dica={d} idioma="en" />
    </PaginaEn>
  );
}
