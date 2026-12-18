import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { ConteudoDica } from "@/components/ConteudoDica";
import { DICAS, dicaPorSlug, urlDica } from "@/lib/dicas";

export const dynamicParams = false;
export const generateStaticParams = () => DICAS.map((d) => ({ slug: d.slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = dicaPorSlug((await params).slug);
  if (!d) return {};
  return {
    title: d.titulo.pt,
    description: d.descricao.pt,
    alternates: { canonical: urlDica(d, "pt"), languages: { "pt-BR": urlDica(d, "pt"), en: urlDica(d, "en") } },
    openGraph: { type: "article", title: d.titulo.pt, description: d.descricao.pt },
  };
}

export default async function PaginaDica({ params }: Props) {
  const d = dicaPorSlug((await params).slug);
  if (!d) notFound();
  return (
    <Pagina>
      <ConteudoDica dica={d} idioma="pt" />
      <p className="troca-idioma">
        <Link prefetch={false} href={urlDica(d, "en")} hrefLang="en">
          Read in English
        </Link>
      </p>
    </Pagina>
  );
}
