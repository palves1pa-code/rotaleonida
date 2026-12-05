import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { CarrosFilme } from "@/components/oficina/CarrosFilme";
import { Comparador } from "@/components/montador/Comparador";
import { Montador } from "@/components/montador/Montador";
import { configOficina } from "@/lib/montador";

export const metadata: Metadata = {
  title: "Oficina: monte seu carro no GTA 6 (em breve)",
  description: "Escolha o carro, veja onde achar, compare os atributos, escolha motor, escapamento, rodas e mais, e saiba quanto custa e em quais oficinas ir, com a rota no mapa.",
  alternates: { canonical: "/oficina" },
  robots: { index: false, follow: true }, // prévia com valores de exemplo: fora do Google até ter dados reais
};

export default function PaginaOficina() {
  const config = configOficina();
  return (
    <Pagina>
      <span className="rotulo-placa">Em breve · Passe Leonida</span>
      <h1>Oficina</h1>
      <p className="h1-sub">
        Escolha o carro, veja onde achar e quanto ele vale, troque motor, escapamento, rodas e o resto, e saiba na hora quanto
        vai gastar e em quais oficinas ir. A rota passa pelo carro e pelas oficinas.
      </p>
      <p className="dica">
        Prévia: os 33 carros que o GTATracker marca como vistos no jogo, com velocidade, aceleração, asfalto, fora de estrada e
        resistência (de 0 a 10) e o tipo de oficina. Os que também estão no nosso mapa trazem foto, valor de venda e onde achar.
        As peças e seus preços são <b>exemplo</b> enquanto coletamos os do jogo.
      </p>
      <CarrosFilme />
      <Montador config={config} recurso="oficina" somarBase={false} rotuloPecas="Peças" />
      <Comparador bases={config.bases} atributos={config.atributos} tipo="carro" fonte="GTATracker" />
      <p className="fonte-dados">
        Carros raros, fotos, fichas e onde achar:{" "}
        <a href="https://mapgenie.io/grand-theft-auto-6/maps/leonida" target="_blank" rel="noopener noreferrer">
          Map Genie <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado).        {" "}
        Atributos (escala de 0 a 10):{" "}
        <a href="https://gtatracker.gg/vi/db" target="_blank" rel="noopener noreferrer">
          GTATracker <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado), ainda não conferidos por nós.
      </p>
    </Pagina>
  );
}
