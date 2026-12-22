import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { Calculadora } from "@/components/banco/Calculadora";
import { dadosCalculadora } from "@/lib/servidor/calculadora";

export const metadata: Metadata = {
  title: "Calculadora de dinheiro do GTA 6: quanto falta para comprar",
  description: "Escolha a arma ou o imóvel, diga quanto você tem e veja quanto falta e um plano variado para juntar: corridas, corridas de drone, assaltos, carros raros e SCOOP, com colecionáveis pelo caminho.",
  alternates: { canonical: "/calculadora" },
};

export default function PaginaCalculadora() {
  const { alvos, fontes } = dadosCalculadora();
  return (
    <Pagina>
      <h1>Quanto falta pra comprar</h1>
      <p className="h1-sub">
        Escolha o que quer comprar, diga quanto tem e veja quanto falta e de onde tirar: {fontes.length} fontes de dinheiro com valor
        conhecido: corridas, corridas de drone, assaltos a lojas, carros raros e containers SCOOP. Escolha o estilo e o plano mistura
        tudo em ordem de caminho, com os colecionáveis que ficam perto.
      </p>
      <Calculadora alvos={alvos} fontes={fontes} />
      <p className="fonte-dados">
        Preços das armas: GTABase. Preço de imóveis, valor de venda dos carros raros, valor dos roubos, prêmios de corridas e drones e valores do SCOOP: Map Genie e GTABase. Colecionáveis
        próximos: Map Genie. Valores do
        jogo podem mudar com atualizações.
      </p>
    </Pagina>
  );
}
