import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Map } from "lucide-react";
import { PaginaEn } from "@/components/PaginaEn";
import { JsonLd, listaDeItens, trilha } from "@/components/JsonLd";
import { ChecklistGuia } from "@/components/guia/ChecklistGuia";
import { CATEGORIAS_GUIA, guiaDaCategoria } from "@/lib/guias";
import { emIngles, nomeCategoriaEn } from "@/lib/itens";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIAS_GUIA.map((c) => ({ slug: c.id }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = CATEGORIAS_GUIA.find((x) => x.id === slug);
  if (!c) return {};
  const { total } = guiaDaCategoria(c.id);
  const nome = nomeCategoriaEn(c.id);
  return {
    title: `All ${total.toLocaleString("en-US")} GTA 6 ${nome} locations: checklist and map`,
    description: `Every ${nome.toLowerCase()} location in GTA 6 (Leonida): where each one is, with photos, a checklist to mark what you found and a link to the interactive map.`,
    alternates: { canonical: `/en/guide/${c.id}`, languages: { "pt-BR": `/guia/${c.id}`, en: `/en/guide/${c.id}` } },
    openGraph: { locale: "en_US" },
  };
}

export default async function GuideEn({ params }: Props) {
  const { slug } = await params;
  const c = CATEGORIAS_GUIA.find((x) => x.id === slug);
  if (!c) notFound();
  const { total, secoes } = guiaDaCategoria(c.id, "en");
  const nome = nomeCategoriaEn(c.id);
  const itens = secoes.flatMap((s) => s.itens).filter((i) => i.url);
  return (
    <PaginaEn pt={`/guia/${c.id}`}>
      <JsonLd
        dados={[
          trilha([["Checklists", "/en/guides"], [nome]]),
          listaDeItens(`GTA 6 ${nome} locations`, itens.map((i) => ({ nome: i.nome, url: i.url! }))),
        ]}
      />
      <p className="migalhas">
        <Link prefetch={false} href="/en/guides">Checklists</Link> › {nome}
      </p>
      <h1>GTA 6 {nome}: all locations</h1>
      <p>
        {emIngles(c.oQueFazer) ?? ""} There are <strong>{total.toLocaleString("en-US")}</strong> in total. Mark each one you find: progress is
        shared with the map.
      </p>
      <p>
        <Link prefetch={false} className="btn btn-principal" href={`/?categoria=${c.id}&lang=en`}>
          <Map size={16} aria-hidden /> Show all on the map
        </Link>
      </p>
      <ChecklistGuia secoes={secoes} total={total} idioma="en" />
      <p className="fonte-dados">
        Location source:{" "}
        {c.fonteOQueFazer ? (
          <a href={c.fonteOQueFazer.url} target="_blank" rel="noopener noreferrer">
            {c.fonteOQueFazer.titulo}
          </a>
        ) : (
          "Map Genie"
        )}
        .
      </p>
    </PaginaEn>
  );
}
