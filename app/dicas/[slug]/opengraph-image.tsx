import { DICAS, dicaPorSlug } from "@/lib/dicas";
import { imagemOg, tamanhoOg } from "@/lib/og";

export const size = tamanhoOg;
export const contentType = "image/png";
export const alt = "Dica do GTA 6";
export const generateStaticParams = () => DICAS.map((d) => ({ slug: d.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const d = dicaPorSlug((await params).slug)!;
  const [titulo, detalhe] = d.titulo.pt.split(": ");
  return imagemOg({ rotulo: "Dica do GTA 6", titulo, detalhe });
}
