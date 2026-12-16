import type { Metadata } from "next";
import { Clapperboard, ExternalLink, GitCompareArrows, LayoutGrid, Trophy, Wrench } from "lucide-react";
import { Estudio } from "@/components/estudio/Estudio";
import { GaragemIdeal } from "@/components/garagem/GaragemIdeal";
import { carrosGaragem } from "@/lib/garagem";
import { CARROS_FILME } from "@/lib/dicas";
import catalogo from "@/data/veiculos.json";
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
  const nFilme = CARROS_FILME.reduce((t, c) => t + c.pontos.length, 0);
  const nCatalogo = (catalogo as { veiculos: unknown[] }).veiculos.length;
  return (
    <Pagina>
      <span className="rotulo-placa">Em breve · Passe Leonida</span>
      <h1>Oficina</h1>
      <p className="h1-sub">
        Escolha o carro, veja onde achar e quanto ele vale, troque motor, escapamento, rodas e o resto, e saiba na hora quanto
        vai gastar e em quais oficinas ir. A rota passa pelo carro e pelas oficinas.
      </p>
      <Estudio
        pagina="oficina"
        abas={[
          { id: "tunar", rotulo: "Tunar carro", desc: "Escolha o carro e troque motor, turbo, rodas e mais", icone: <Wrench size={20} />, conta: String(n) },
          { id: "comparar", rotulo: "Comparar", desc: "Até 3 carros lado a lado, atributo por atributo", icone: <GitCompareArrows size={20} /> },
          { id: "garagem", rotulo: "Garagem ideal", desc: "O melhor carro para o seu uso e orçamento", icone: <Trophy size={20} /> },
          { id: "filme", rotulo: "Carros de filme", desc: "Clássicos do cinema recriados em Leonida, com rota", icone: <Clapperboard size={20} />, conta: String(nFilme) },
          { id: "catalogo", rotulo: "Todos os veículos", desc: "Catálogo completo com Standouts, valores e região", icone: <LayoutGrid size={20} />, conta: String(nCatalogo) },
        ]}
        paineis={{
          tunar: (
            <>
              <Montador config={config} recurso="oficina" somarBase={false} rotuloPecas="Peças" seloPecas="preço estimado" />
              <p className="dica">
                Prévia: {n} carros e motos ({n - nStandout} modelos e {nStandout} Standouts) com velocidade, aceleração, asfalto, fora
                de estrada e resistência (de 0 a 10). As peças e seus preços são <b>preço estimado</b>: nenhuma fonte publicou ainda a
                tabela de preços das oficinas do jogo.
              </p>
            </>
          ),
          comparar: <Comparador bases={config.bases} atributos={config.atributos} tipo="carro" fonte="GTATracker e da GTABase" />,
          garagem: <GaragemIdeal carros={carrosGaragem()} />,
          filme: <CarrosFilme />,
          catalogo: <CatalogoVeiculos />,
        }}
      />
      <p className="fonte-dados">
        Fotos dos veículos:{" "}
        <a href="https://www.gtaboss.gg/gta-6/vehicles" target="_blank" rel="noopener noreferrer">
          GTA Boss <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado). Carros raros no mapa, fichas e onde achar:{" "}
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
