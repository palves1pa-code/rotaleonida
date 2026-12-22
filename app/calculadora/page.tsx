import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { Calculadora } from "@/components/banco/Calculadora";
import { dadosCalculadora } from "@/lib/servidor/calculadora";

export const metadata: Metadata = {
  title: "Calculadora de dinheiro do GTA 6: quanto falta para comprar",
  description: "Escolha a arma ou o imóvel, diga quanto você tem e veja quanto falta e quais carros raros e roubos cobrem a diferença.",
  alternates: { canonical: "/calculadora" },
};

export default function PaginaCalculadora() {
  const { alvos, fontes } = dadosCalculadora();
  return (
    <Pagina>
      <h1>Quanto falta pra comprar</h1>
      <p className="h1-sub">
        Escolha o que quer comprar, diga quanto tem e veja quanto falta e de onde tirar: {fontes.length} fontes de dinheiro com valor
        conhecido (carros raros para vender e roubos).
      </p>
      <Calculadora alvos={alvos} fontes={fontes} />
      <p className="fonte-dados">
        Preços das armas: GTABase. Preço de imóveis, valor de venda dos carros raros e valor dos roubos: Map Genie e GTABase. Valores do
        jogo podem mudar com atualizações.
      </p>
    </Pagina>
  );
}
