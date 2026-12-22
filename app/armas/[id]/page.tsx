import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/Pagina";
import { FichaItem } from "@/components/banco/FichaItem";
import { JsonLd, trilha } from "@/components/JsonLd";
import { ATR_ARMA, armasBanco } from "@/lib/servidor/catalogo";
import { FonteArmas } from "@/components/banco/Fontes";

export const dynamicParams = false;
export const generateStaticParams = () => armasBanco().map((v) => ({ id: v.id }));
type Props = { params: Promise<{ id: string }> };
const achar = (id: string) => armasBanco().find((v) => v.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = achar((await params).id);
  if (!v) return {};
  const st = v.stats[0] != null ? ` Dano ${v.stats[0]}/10, alcance ${v.stats[3]}/10.` : "";
  return {
    title: `${v.nome} no GTA 6: dano, preço e como conseguir`,
    description: `${v.nome} (${v.grupo.toLowerCase()}) em GTA 6.${st} Preço na loja, carregador e como conseguir.`,
    alternates: { canonical: `/armas/${v.id}` },
    openGraph: v.foto ? { images: [v.foto] } : undefined,
  };
}

export default async function PaginaArma({ params }: Props) {
  const { id } = await params;
  const lista = armasBanco();
  const k = lista.findIndex((v) => v.id === id);
  if (k < 0) notFound();
  const v = lista[k];
  const mesma = lista.filter((x) => x.grupo === v.grupo);
  const j = mesma.indexOf(v);
  return (
    <Pagina>
      <JsonLd dados={trilha([["Armas", "/armas"], [v.nome, `/armas/${v.id}`]])} />
      <FichaItem
        item={v}
        tipo="arma"
        atributos={ATR_ARMA}
        base="/armas"
        rotuloBase="Armas"
        comparar="/armeiro"
        fonte={<FonteArmas />}
        vizinhos={{ anterior: mesma[j - 1], proximo: mesma[j + 1] }}
      />
    </Pagina>
  );
}
