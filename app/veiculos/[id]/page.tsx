import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pagina } from "@/components/Pagina";
import { FichaItem } from "@/components/banco/FichaItem";
import { JsonLd, trilha } from "@/components/JsonLd";
import { ATR_VEICULO, veiculosBanco } from "@/lib/servidor/catalogo";
import { FonteVeiculos } from "@/components/banco/Fontes";

export const dynamicParams = false;
export const generateStaticParams = () => veiculosBanco().map((v) => ({ id: v.id }));
type Props = { params: Promise<{ id: string }> };
const achar = (id: string) => veiculosBanco().find((v) => v.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = achar((await params).id);
  if (!v) return {};
  const st = v.stats[0] != null ? ` Velocidade ${v.stats[0]}/10, aceleração ${v.stats[1]}/10.` : "";
  return {
    title: `${v.nome} no GTA 6: atributos, ficha e valor de venda`,
    description: `${v.nome} (${v.grupo.toLowerCase()}) em GTA 6.${st} Especificações, onde achar e quanto vale na venda.`,
    alternates: { canonical: `/veiculos/${v.id}` },
    openGraph: v.foto ? { images: [v.foto] } : undefined,
  };
}

export default async function PaginaVeiculo({ params }: Props) {
  const { id } = await params;
  const lista = veiculosBanco();
  const k = lista.findIndex((v) => v.id === id);
  if (k < 0) notFound();
  const v = lista[k];
  const mesma = lista.filter((x) => x.grupo === v.grupo);
  const j = mesma.indexOf(v);
  return (
    <Pagina>
      <JsonLd dados={trilha([["Veículos", "/veiculos"], [v.nome, `/veiculos/${v.id}`]])} />
      <FichaItem
        item={v}
        tipo="veiculo"
        atributos={ATR_VEICULO}
        base="/veiculos"
        rotuloBase="Veículos"
        comparar="/oficina"
        fonte={<FonteVeiculos />}
        vizinhos={{ anterior: mesma[j - 1], proximo: mesma[j + 1] }}
      />
    </Pagina>
  );
}
