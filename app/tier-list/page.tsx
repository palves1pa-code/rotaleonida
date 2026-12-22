import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { TierList } from "@/components/banco/TierList";
import { FonteArmas, FonteVeiculos } from "@/components/banco/Fontes";
import { tierArmas, tierCarros } from "@/lib/servidor/tier";

export const metadata: Metadata = {
  title: "Tier list do GTA 6: melhores carros e armas (S, A, B, C)",
  description: "Os melhores carros, motos e armas de GTA 6 separados em tiers S, A, B e C pelos atributos do próprio jogo.",
  alternates: { canonical: "/tier-list" },
};

export default function PaginaTier() {
  return (
    <Pagina>
      <h1>Tier list</h1>
      <p className="h1-sub">
        Sem achismo: a posição vem só dos atributos do menu do jogo. Carros e motos pela média de velocidade, aceleração e
        dirigibilidade no asfalto; armas pela média de dano, precisão, manuseio e alcance. Tier S são os 10% do topo, A os 25%
        seguintes, B os 35% seguintes e C o resto.
      </p>
      <TierList carros={tierCarros()} armas={tierArmas()} />
      <p className="fonte-dados">
        <FonteVeiculos /> <FonteArmas />
      </p>
    </Pagina>
  );
}
