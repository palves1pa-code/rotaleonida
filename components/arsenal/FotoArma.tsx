import { SilhuetaArma } from "./SilhuetaArma";
import { midia } from "@/lib/site";

/** Foto da arma (GTABase, hospedada por nós em /midia/armas) ou, sem foto, a silhueta do tipo */
export const urlFotoArma = (a: { id: string; foto?: string | null }) => (a.foto ? midia(`/midia/armas/${a.id}.webp`) : null);

export function FotoArma({ arma, largura = 72 }: { arma: { id: string; nome: string; tipo: string; foto?: string | null; silhueta?: string | null }; largura?: number }) {
  const url = urlFotoArma(arma);
  if (!url) return <SilhuetaArma tipo={arma.silhueta || arma.tipo} largura={largura} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="foto-arma" src={url} alt={arma.nome} width={largura} height={Math.round((largura * 9) / 16)} loading="lazy" decoding="async" style={{ width: largura }} />
  );
}
