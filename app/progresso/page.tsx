import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { ProgressoApp } from "@/components/progresso/ProgressoApp";
import { secoesProgresso } from "@/lib/servidor/progresso";

export const metadata: Metadata = {
  title: "Progresso do GTA 6: todos os veículos, armas, animais, coleções e atividades",
  description:
    "Tudo que o menu Progresso do GTA 6 conta, num lugar só: 557 veículos por categoria, 280 distintos, armas e 130 variantes, animais, cartas, atividades, gangues e roubos. Marque o que você já tem.",
  alternates: { canonical: "/progresso" },
};

export default function Progresso() {
  const secoes = secoesProgresso();
  return (
    <Pagina>
      <span className="rotulo-placa">Progresso</span>
      <h1>Tudo que conta no seu progresso</h1>
      <p>
        Organizado como o menu Progresso do jogo: escolha uma seção, depois a categoria, e toque num item para ver a ficha.
        Marque o que você já tem; fica salvo neste aparelho.
      </p>
      <ProgressoApp secoes={secoes} />
      <p className="fonte-dados">
        Nomes, categorias, totais e descrições: menu Progresso do jogo (PT-BR), transcrito de vídeos enviados por jogador. Onde o
        menu não mostrou o item, usamos os nossos dados. Atributos de veículos:{" "}
        <a href="https://gtatracker.gg/vi/db" target="_blank" rel="noopener noreferrer">
          GTATracker <ExternalLink size={12} aria-hidden />
        </a>{" "}
        e{" "}
        <a href="https://www.gtabase.com/gta-6/" target="_blank" rel="noopener noreferrer">
          GTABase <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado). Fotos de veículos e armas: GTA Boss (uso autorizado). Pontos no mapa e variantes:{" "}
        <a href="https://mapgenie.io/grand-theft-auto-6/maps/leonida" target="_blank" rel="noopener noreferrer">
          Map Genie <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado). Modelos conferidos na{" "}
        <a href="https://gta.fandom.com/wiki/Grand_Theft_Auto_VI" target="_blank" rel="noopener noreferrer">
          GTA Wiki <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (CC BY-SA). Fan site, sem ligação com a Rockstar Games.
      </p>
    </Pagina>
  );
}
