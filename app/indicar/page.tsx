import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { PainelIndicacao } from "@/components/indicacao/PainelIndicacao";

export const metadata: Metadata = {
  title: "Indique e ganhe: Passe Leonida grátis ou 10% de comissão",
  description: "Indique 5 amigos que comprarem o Passe Leonida e ganhe o seu de graça. Já tem o Passe? Ganhe 10% de cada venda pelo seu link, por PIX.",
  alternates: { canonical: "/indicar" },
};

export default function Indicar() {
  return (
    <Pagina>
      <span className="rotulo-placa">Indique e ganhe</span>
      <h1>Indique amigos e ganhe o Passe grátis</h1>
      <p>5 amigos compraram o Passe pelo seu link? O seu sai de graça. Se você já tem o Passe, ganha 10% de cada venda, direto no PIX.</p>
      <PainelIndicacao />
    </Pagina>
  );
}
