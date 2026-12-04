import { CATEGORIAS_GUIA, guiaDaCategoria } from "@/lib/guias";
import { imagemOg, tamanhoOg } from "@/lib/og";

export const size = tamanhoOg;
export const contentType = "image/png";
export const alt = "Guia em checklist do GTA 6";
export const generateStaticParams = () => CATEGORIAS_GUIA.map((c) => ({ slug: c.id }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CATEGORIAS_GUIA.find((x) => x.id === slug)!;
  return imagemOg({ rotulo: "Guia do GTA 6", titulo: `${c.nome}: onde fica cada um`, detalhe: `${guiaDaCategoria(c.id).total} locais · checklist e mapa` });
}
