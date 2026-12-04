import { CATEGORIAS, CATEGORIA_POR_ID } from "@/lib/categorias";
import { pontosDaCategoria } from "@/lib/dados";
import { imagemOg, tamanhoOg } from "@/lib/og";

export const size = tamanhoOg;
export const contentType = "image/png";
export const alt = "Categoria do mapa de Leonida";
export const generateStaticParams = () => CATEGORIAS.filter((c) => pontosDaCategoria(c.id).length > 0).map((c) => ({ slug: c.id }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const c = CATEGORIA_POR_ID[(await params).slug];
  return imagemOg({ rotulo: "Mapa do GTA 6", titulo: `${c.nome} em Leonida`, detalhe: `${pontosDaCategoria(c.id).length} locais no mapa interativo` });
}
