import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { Montador } from "@/components/montador/Montador";
import { configArmeiro } from "@/lib/montador";

export const metadata: Metadata = {
  title: "Armeiro: monte sua arma no GTA 6 (em breve)",
  description: "Escolha a arma, veja os atributos, coloque acessórios e saiba quanto custa e em quais lojas comprar, com a rota no mapa de Leonida.",
  alternates: { canonical: "/armeiro" },
  robots: { index: false, follow: true }, // prévia com valores de exemplo: fora do Google até ter dados reais
};

export default function PaginaArmeiro() {
  return (
    <Pagina>
      <span className="rotulo-placa">Em breve · Passe Leonida</span>
      <h1>Armeiro</h1>
      <p className="h1-sub">
        Escolha a arma, veja os atributos, encaixe os acessórios e saiba na hora quanto a montagem vai custar e em quais lojas
        comprar cada peça. Depois é só traçar a rota no mapa.
      </p>
      <p className="dica">
        Prévia: as armas lendárias, as fotos, os preços e onde comprar são reais. Os atributos e os acessórios estão com valores
        de <b>exemplo</b> enquanto mapeamos os do jogo.
      </p>
      <Montador config={configArmeiro()} recurso="armeiro" somarBase rotuloPecas="Acessórios" />
      <p className="fonte-dados">
        Armas lendárias, fotos, preços e lojas:{" "}
        <a href="https://mapgenie.io/grand-theft-auto-6/maps/leonida" target="_blank" rel="noopener noreferrer">
          Map Genie <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado).
      </p>
    </Pagina>
  );
}
