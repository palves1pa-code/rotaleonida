import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { ListaConquistas, type Conquista } from "@/components/ListaConquistas";
import { ChecklistCem } from "@/components/ChecklistCem";
import { CalendarHeart, Egg, ListChecks, Trophy } from "lucide-react";
import { Estudio } from "@/components/estudio/Estudio";
import { PainelPlatina } from "@/components/conquistas/PainelPlatina";
import dados from "@/data/conquistas.json";

const conquistas = dados.conquistas as Conquista[];

export const metadata: Metadata = {
  title: "Platina e 100% do GTA 6: troféus, conquistas e checklist com progresso",
  description: `As ${conquistas.length} conquistas e troféus do GTA 6 em português, com o que fazer para cada uma. Marque as que já tem e acompanhe a platina e o checklist dos 100% por categoria.`,
  alternates: { canonical: "/conquistas" },
};

export default function Conquistas() {
  return (
    <Pagina>
      <span className="rotulo-placa">Platina</span>
      <h1>Platina e 100%</h1>
      <PainelPlatina conquistas={conquistas} />
      <Estudio
        pagina="conquistas"
        abas={[
          { id: "conquistas", rotulo: "Conquistas e troféus", desc: "Marque as que já tem; spoilers ficam escondidos", icone: <Trophy size={20} />, conta: String(conquistas.length) },
          { id: "cem", rotulo: "Checklist dos 100%", desc: "Cada coleção do mapa, com rota do que falta", icone: <ListChecks size={20} /> },
          { id: "easter", rotulo: "Easter eggs", desc: "Segredos e referências escondidas", icone: <Egg size={20} />, href: "/easter-eggs" },
          { id: "retro", rotulo: "Retrospectiva", desc: "Seu ano em Leonida num cartão", icone: <CalendarHeart size={20} />, href: "/retrospectiva" },
        ]}
        paineis={{
          conquistas: (
            <>
              <p className="dica">
                São {conquistas.length} conquistas no Xbox (1.000 pontos) e {conquistas.length} troféus no PlayStation 5, contando a
                platina. Marque as que você já tem: fica salvo junto com o seu progresso no mapa. Para a maioria ainda não há um passo a
                passo confirmado pelas nossas fontes; quando houver, aparece no cartão.
              </p>
              <ListaConquistas conquistas={conquistas} />
            </>
          ),
          cem: (
            <>
              <p className="dica">Seu progresso em cada coleção e atividade do mapa. Escolha o condado e gere a rota do que falta.</p>
              <ChecklistCem />
            </>
          ),
        }}
      />
      <p className="fonte-dados">
        Lista e requisitos: <a href={dados._fonte.url} target="_blank" rel="noopener noreferrer">{dados._fonte.nome}</a> (
        {dados._fonte.licenca}), traduzidos pela Rota Leonida. Nomes das conquistas em inglês, como no jogo.
      </p>
    </Pagina>
  );
}
