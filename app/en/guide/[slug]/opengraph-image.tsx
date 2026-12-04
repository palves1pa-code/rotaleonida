import { CATEGORIAS_GUIA, guiaDaCategoria } from "@/lib/guias";
import { nomeCategoriaEn } from "@/lib/itens";
import { imagemOg, tamanhoOg } from "@/lib/og";

export const size = tamanhoOg;
export const contentType = "image/png";
export const alt = "GTA 6 collectibles checklist";
export const generateStaticParams = () => CATEGORIAS_GUIA.map((c) => ({ slug: c.id }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CATEGORIAS_GUIA.find((x) => x.id === slug)!;
  return imagemOg({ rotulo: "GTA 6 checklist", titulo: `${nomeCategoriaEn(c.id)}: every location`, detalhe: `${guiaDaCategoria(c.id).total} locations · checklist and map` });
}
