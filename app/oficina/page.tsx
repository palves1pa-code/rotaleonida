import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { CarrosFilme } from "@/components/oficina/CarrosFilme";
import { CatalogoVeiculos } from "@/components/oficina/CatalogoVeiculos";
import { Comparador } from "@/components/montador/Comparador";
import { Montador } from "@/components/montador/Montador";
import { configOficina } from "@/lib/montador";

export const metadata: Metadata = {
  title: "Oficina: monte seu carro no GTA 6 (em breve)",
  description:
    "Escolha entre centenas de carros e motos de Leonida, veja onde achar e quanto valem, compare os atributos, escolha motor, escapamento, rodas e mais, e consulte o catálogo de Standouts.",
  alternates: { canonical: "/oficina" },
  robots: { index: false, follow: true }, // prévia com preços de peças estimados: fora do Google até ter dados reais
};

export default function PaginaOficina() {
  const config = configOficina();
  const n = config.bases.length;
  const nStandout = config.bases.filter((b) => b.standout).length;
  return (
    <Pagina>
      <span className="rotulo-placa">Em breve · Passe Leonida</span>
      <h1>Oficina</h1>
      <p className="h1-sub">
        Escolha o carro, veja onde achar e quanto ele vale, troque motor, escapamento, rodas e o resto, e saiba na hora quanto
        vai gastar e em quais oficinas ir. A rota passa pelo carro e pelas oficinas.
      </p>
      <p className="dica">
        Prévia: {n} carros e motos ({n - nStandout} modelos e {nStandout} Standouts) com velocidade, aceleração, asfalto, fora de
        estrada e resistência (de 0 a 10), filtráveis por classe. Os que estão no nosso mapa trazem foto e onde achar; os demais Standouts estão no catálogo, mais abaixo. As peças e
        seus preços são <b>preço estimado</b>: nenhuma fonte publicou ainda a tabela de preços das oficinas do jogo.
      </p>
      <CarrosFilme />
      <Montador config={config} recurso="oficina" somarBase={false} rotuloPecas="Peças" seloPecas="preço estimado" />
      <Comparador bases={config.bases} atributos={config.atributos} tipo="carro" fonte="GTATracker e da GTABase" />
      <CatalogoVeiculos />
      <p className="fonte-dados">
        Carros raros no mapa, fotos, fichas e onde achar:{" "}
        <a href="https://mapgenie.io/grand-theft-auto-6/maps/leonida" target="_blank" rel="noopener noreferrer">
          Map Genie <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado). Atributos (escala de 0 a 10):{" "}
        <a href="https://gtatracker.gg/vi/db" target="_blank" rel="noopener noreferrer">
          GTATracker <ExternalLink size={12} aria-hidden />
        </a>{" "}
        e{" "}
        <a href="https://www.gtabase.com/gta-6/vehicles/" target="_blank" rel="noopener noreferrer">
          GTABase <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado), ainda não conferidos por nós. Standouts, conjuntos, valores de venda, custo de registro e região: GTABase.
        Lista de modelos conferida na{" "}
        <a href="https://gta.fandom.com/wiki/Vehicles_in_GTA_VI" target="_blank" rel="noopener noreferrer">
          GTA Wiki <ExternalLink size={12} aria-hidden />
        </a>
        .
      </p>
    </Pagina>
  );
}
