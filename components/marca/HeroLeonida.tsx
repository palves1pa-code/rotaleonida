import { MARCA } from "@/lib/marca";

/** Hero: pôr do sol rosa de Vice City, prédios art déco, mar turquesa e coqueiros (elements/cabecalho-largo) */
export function HeroLeonida({ prioridade = false, comPlaca = false }: { prioridade?: boolean; comPlaca?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={comPlaca ? MARCA.cabecalhoLargoComPlaca : MARCA.cabecalhoLargo}
      alt={comPlaca ? "Rota Leonida: placa de saída sobre o pôr do sol rosa, com prédios, mar e coqueiros" : "Pôr do sol rosa sobre o mar, com prédios art déco e coqueiros"}
      width={1600}
      height={500}
      className="hero-img"
      fetchPriority={prioridade ? "high" : "auto"}
    />
  );
}
