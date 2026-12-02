import { MARCA } from "@/lib/marca";

/** Hero: céu de pôr do sol, sol listrado, mar e coqueiros (elements/cabecalho-largo.svg) */
export function HeroLeonida({ prioridade = false }: { prioridade?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={MARCA.cabecalhoLargo}
      alt="Pôr do sol sobre o mar de Leonida, com coqueiros"
      width={1600}
      height={400}
      className="hero-img"
      fetchPriority={prioridade ? "high" : "auto"}
    />
  );
}
