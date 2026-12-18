import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Map } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { JsonLd, listaDeItens, trilha } from "@/components/JsonLd";
import { ChecklistGuia } from "@/components/guia/ChecklistGuia";
import { CATEGORIAS_GUIA, guiaDaCategoria } from "@/lib/guias";
import { formatarNumero } from "@/lib/texto";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIAS_GUIA.map((c) => ({ slug: c.id }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = CATEGORIAS_GUIA.find((x) => x.id === slug);
  if (!c) return {};
  const { total } = guiaDaCategoria(c.id);
  return {
    title: `${c.nome} do GTA 6: checklist com os ${formatarNumero(total)} locais`,
    description: `Guia em checklist de ${c.nome.toLowerCase()} em Leonida: onde fica cada um, marque o que já achou e abra no mapa interativo.`,
    alternates: { canonical: `/guia/${c.id}`, languages: { "pt-BR": `/guia/${c.id}`, en: `/en/guide/${c.id}` } },
  };
}

export default async function PaginaGuia({ params }: Props) {
  const { slug } = await params;
  const c = CATEGORIAS_GUIA.find((x) => x.id === slug);
  if (!c) notFound();
  const { total, secoes } = guiaDaCategoria(c.id);
  const itens = secoes.flatMap((s) => s.itens).filter((i) => i.url);
  return (
    <Pagina>
      <JsonLd
        dados={[
          trilha([["Guias", "/guias"], [c.nome]]),
          listaDeItens(`${c.nome} do GTA 6`, itens.map((i) => ({ nome: i.nome, url: i.url! }))),
        ]}
      />
      <p className="migalhas">
        <Link prefetch={false} href="/guias">Guias</Link> › {c.nome}
      </p>
      <h1>{c.nome}: checklist</h1>
      <p>
        {c.oQueFazer} São <strong>{formatarNumero(total)}</strong> no total. Marque cada um que achar: o progresso é o mesmo do
        mapa.
      </p>
      <p>
        <Link prefetch={false} className="btn btn-principal" href={`/?categoria=${c.id}`}>
          <Map size={16} aria-hidden /> Ver todos no mapa
        </Link>
      </p>
      <ChecklistGuia secoes={secoes} total={total} />
      {c.fonteOQueFazer && (
        <p className="fonte-dados">
          Fonte das localizações:{" "}
          <a href={c.fonteOQueFazer.url} target="_blank" rel="noopener noreferrer">
            {c.fonteOQueFazer.titulo}
          </a>
          , traduzido pela Rota Leonida.
        </p>
      )}
      <p className="troca-idioma">
        <Link prefetch={false} href={`/en/guide/${c.id}`} hrefLang="en">
          Read in English
        </Link>
      </p>
    </Pagina>
  );
}
