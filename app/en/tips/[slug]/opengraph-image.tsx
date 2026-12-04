import { DICAS, dicaPorSlugEn } from "@/lib/dicas";
import { imagemOg, tamanhoOg } from "@/lib/og";

export const size = tamanhoOg;
export const contentType = "image/png";
export const alt = "GTA 6 guide";
export const generateStaticParams = () => DICAS.map((d) => ({ slug: d.slugEn }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const d = dicaPorSlugEn((await params).slug)!;
  const [titulo, detalhe] = d.titulo.en.split(": ");
  return imagemOg({ rotulo: "GTA 6 guide", titulo, detalhe });
}
