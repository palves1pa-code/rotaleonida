import type { Metadata } from "next";
import { Crosshair, ExternalLink, GitCompareArrows, Swords } from "lucide-react";
import { Estudio } from "@/components/estudio/Estudio";
import { ArsenalApp } from "@/components/ArsenalApp";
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
      <Estudio
        pagina="armeiro"
        abas={[
          { id: "montar", rotulo: "Montar arma", desc: "Escolha a arma e encaixe cano, mira, carregador e mais", icone: <Crosshair size={20} />, conta: String(config.bases.length) },
          { id: "comparar", rotulo: "Comparar", desc: "Até 3 armas lado a lado: dano, alcance, precisão", icone: <GitCompareArrows size={20} /> },
          { id: "arsenal", rotulo: "Arsenal", desc: "Todas as armas, onde achar e seu loadout", icone: <Swords size={20} /> },
        ]}
        paineis={{
          montar: (
            <>
              <Montador config={config} recurso="armeiro" somarBase rotuloPecas="Acessórios" />
              <p className="dica">
                Prévia: {config.bases.length} armas com atributos do jogo (dano, alcance, precisão e manuseio, de 0 a 10) e preço na
                loja segundo o GTABase. Nas 20 armas que o GTATracker publica, os números das duas fontes batem; nas demais, só o
                GTABase tem o dado. Nenhuma fonte publica os acessórios do jogo: os da lista e seus preços são <b>preço estimado</b>,
                só para ter ideia do total.
              </p>
            </>
          ),
          comparar: <Comparador bases={config.bases} atributos={config.atributos} tipo="arma" fonte="GTABase e do GTATracker" />,
          arsenal: (
            <>
              <p className="dica">
                Monte o que você leva consigo, no carro e no esconderijo, e compartilhe com a galera. Achou uma arma pelo mapa? Use{" "}
                <b>Marcar no mapa</b> para guardar onde ela está (fica salvo só neste aparelho). Em beta: preço e forma de conseguir
                vêm do GTABase na maioria das armas.
              </p>
              <ArsenalApp />
            </>
          ),
        }}
      />
      <p className="fonte-dados">
        Preço, como obter, ficha e atributos (escala de 0 a 10):{" "}
        <a href="https://www.gtabase.com/gta-6/weapons/" target="_blank" rel="noopener noreferrer">
          GTABase <ExternalLink size={12} aria-hidden />
        </a>{" "}
        e{" "}
        <a href="https://gtatracker.gg/vi/db/weapons" target="_blank" rel="noopener noreferrer">
          GTATracker <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado), ainda não conferidos por nós. Preço das armas com uma só fonte. Tipo de cada arma: GTA Wiki (CC
        BY-SA). Fotos das armas: GTABase e GTA Boss (uso autorizado). Nas armas sem foto, silhuetas: arte da Rota Leonida.
      </p>
    </Pagina>
  );
}
