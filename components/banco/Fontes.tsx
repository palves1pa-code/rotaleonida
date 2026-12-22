import { ExternalLink } from "lucide-react";

const L = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children} <ExternalLink size={12} aria-hidden />
  </a>
);

export function FonteVeiculos() {
  return (
    <>
      Atributos (escala do jogo, 0 a 10), especificações e notas de corrida: <L href="https://gtatracker.com/">GTATracker</L> e{" "}
      <L href="https://www.gtabase.com/gta-6/vehicles/">GTABase</L>. Fotos: GTA Boss. Valor de venda e onde achar dos raros: Map
      Genie. Números conferidos com o <L href="https://www.gtaboom.com/gta-6-vehicle-catalog">GTA BOOM</L>.
    </>
  );
}

export function FonteArmas() {
  return (
    <>
      Atributos (escala do jogo, 0 a 10), preço, ficha e como conseguir: <L href="https://www.gtabase.com/gta-6/weapons/">GTABase</L> e{" "}
      <L href="https://gtatracker.com/">GTATracker</L>. Tipo das armas: GTA Wiki. Números conferidos com o{" "}
      <L href="https://www.gtaboom.com/gta-6-weapon-catalog">GTA BOOM</L>.
    </>
  );
}
