import { MARCA } from "@/lib/marca";

/** Placa com o céu e a pista, direto de /brand */
export function HeroPorDoSol({ prioridade = false }: { prioridade?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={MARCA.heroPorDoSol}
      alt="Placa verde de rodovia escrita Rota Leonida, Saída 6 · Vice City, diante do pôr do sol"
      width={1600}
      height={900}
      className="hero-img"
      fetchPriority={prioridade ? "high" : "auto"}
    />
  );
}
