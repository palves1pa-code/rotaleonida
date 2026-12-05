import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { Comparador } from "@/components/montador/Comparador";
import { Montador } from "@/components/montador/Montador";
import { configArmeiro } from "@/lib/montador";

export const metadata: Metadata = {
  title: "Armeiro: monte sua arma no GTA 6 (em breve)",
  description: "Escolha a arma, veja os atributos, coloque acessórios e saiba quanto custa e em quais lojas comprar, com a rota no mapa de Leonida.",
  alternates: { canonical: "/armeiro" },
  robots: { index: false, follow: true }, // prévia com valores de exemplo: fora do Google até ter dados reais
};

export default function PaginaArmeiro() {
  const config = configArmeiro();
  return (
    <Pagina>
      <span className="rotulo-placa">Em breve · Passe Leonida</span>
      <h1>Armeiro</h1>
      <p className="h1-sub">
        Escolha a arma, veja os atributos, encaixe os acessórios e saiba na hora quanto a montagem vai custar e em quais lojas
        comprar cada peça. Depois é só traçar a rota no mapa.
      </p>
      <p className="dica">
        Prévia: as 20 armas com atributos do jogo publicados pelo GTATracker (dano, alcance, precisão e manuseio, de 0 a 10).
        Preço das armas ainda a confirmar. Os acessórios e seus preços são <b>exemplo</b> enquanto coletamos os do jogo.
      </p>
      <Montador config={config} recurso="armeiro" somarBase rotuloPecas="Acessórios" />
      <Comparador bases={config.bases} atributos={config.atributos} tipo="arma" fonte="GTATracker" />
      <p className="fonte-dados">
        Armas, ficha e atributos (escala de 0 a 10):{" "}
        <a href="https://gtatracker.gg/vi/db/weapons" target="_blank" rel="noopener noreferrer">
          GTATracker <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado), ainda não conferidos por nós. Silhuetas: arte da Rota Leonida.
      </p>
    </Pagina>
  );
}
