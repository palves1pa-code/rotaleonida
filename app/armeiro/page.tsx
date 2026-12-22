import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, Crosshair, ExternalLink, GitCompareArrows, LayoutGrid, Swords } from "lucide-react";
import { armasBanco } from "@/lib/servidor/catalogo";
import { Estudio } from "@/components/estudio/Estudio";
import { ArsenalApp } from "@/components/ArsenalApp";
import { Pagina } from "@/components/Pagina";
import { Comparador } from "@/components/montador/Comparador";
import { Montador } from "@/components/montador/Montador";
import { configArmeiro } from "@/lib/montador";

export const metadata: Metadata = {
  title: "Armeiro: atributos, preço e comparador de armas do GTA 6",
  description: "Todas as armas de Leonida com dano, alcance, precisão e manuseio, preço na loja, como conseguir, comparador e seu arsenal.",
  alternates: { canonical: "/armeiro" },
};

export default function PaginaArmeiro() {
  const config = configArmeiro();
  return (
    <Pagina>
      <h1>Armeiro</h1>
      <p className="h1-sub">
        Escolha a arma, veja os atributos, o preço na loja e como conseguir, e compare com outras. Os acessórios chegam quando o
        jogo revelar quais são e quanto custam. Quer ver todas por tipo? Abra o{" "}
        <Link prefetch={false} href="/armas">
          banco de armas
        </Link>
        .
      </p>
      <Estudio
        pagina="armeiro"
        abas={[
          { id: "montar", rotulo: "Ver arma", desc: "Atributos, ficha, preço e como conseguir (acessórios em breve)", icone: <Crosshair size={20} />, conta: String(config.bases.length) },
          { id: "comparar", rotulo: "Comparar", desc: "Até 3 armas lado a lado: dano, alcance, precisão", icone: <GitCompareArrows size={20} /> },
          { id: "arsenal", rotulo: "Arsenal", desc: "Onde achar cada arma e seu loadout", icone: <Swords size={20} /> },
          { id: "armas", rotulo: "Todas as armas", desc: "Por tipo, com atributos, ficha e preço de cada uma", icone: <LayoutGrid size={20} />, conta: String(armasBanco().length), href: "/armas" },
          { id: "tier", rotulo: "Tier list", desc: "As melhores armas em S, A, B e C", icone: <BarChart3 size={20} />, href: "/tier-list?tipo=armas" },
        ]}
        paineis={{
          montar: (
            <>
              <Montador config={config} recurso="armeiro" rotuloPecas="Acessórios" />
              <p className="dica">
                {config.bases.length} armas com atributos do jogo (dano, alcance, precisão e manuseio, de 0 a 10) e preço na loja
                segundo o GTABase. Nas 20 armas que o GTATracker publica, os números das duas fontes batem; nas demais, só o GTABase
                tem o dado.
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
