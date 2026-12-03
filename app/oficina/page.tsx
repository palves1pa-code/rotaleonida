import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { Montador } from "@/components/montador/Montador";
import { configOficina } from "@/lib/montador";

export const metadata: Metadata = {
  title: "Oficina: monte seu carro no GTA 6 (em breve)",
  description: "Escolha o carro, veja onde achar, compare os atributos, escolha motor, escapamento, rodas e mais, e saiba quanto custa e em quais oficinas ir, com a rota no mapa.",
  alternates: { canonical: "/oficina" },
  robots: { index: false, follow: true }, // prévia com valores de exemplo: fora do Google até ter dados reais
};

export default function PaginaOficina() {
  return (
    <Pagina>
      <span className="rotulo-placa">Em breve · Passe Leonida</span>
      <h1>Oficina</h1>
      <p className="h1-sub">
        Escolha o carro, veja onde achar e quanto ele vale, troque motor, escapamento, rodas e o resto, e saiba na hora quanto
        vai gastar e em quais oficinas ir. A rota passa pelo carro e pelas oficinas.
      </p>
      <p className="dica">
        Prévia: os carros raros, as fotos, o valor de venda, a ficha e onde achar são reais. Os atributos e as peças estão com
        valores de <b>exemplo</b> enquanto mapeamos os do jogo.
      </p>
      <Montador config={configOficina()} recurso="oficina" somarBase={false} rotuloPecas="Peças" />
      <p className="fonte-dados">
        Carros raros, fotos, fichas e onde achar:{" "}
        <a href="https://mapgenie.io/grand-theft-auto-6/maps/leonida" target="_blank" rel="noopener noreferrer">
          Map Genie <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado).
      </p>
    </Pagina>
  );
}
