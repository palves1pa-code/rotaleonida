import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { ListaConquistas, type Conquista } from "@/components/ListaConquistas";
import { ChecklistCem } from "@/components/ChecklistCem";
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
      <h2>Checklist dos 100%</h2>
      <p>Seu progresso em cada coleção e atividade do mapa. Toque no pino para ver no mapa o que falta e montar a rota.</p>
      <ChecklistCem />
      <h2>Conquistas e troféus</h2>
      <p>
        São {conquistas.length} conquistas no Xbox (1.000 pontos) e {conquistas.length} troféus no PlayStation 5, contando a
        platina. Marque as que você já tem: fica salvo junto com o seu progresso no mapa. As que revelam partes da história
        ficam escondidas até você tocar.
      </p>
      <p className="aviso-dados">
        Para a maioria ainda não há um passo a passo confirmado pelas nossas fontes. Quando houver, aparece abaixo do
        requisito.
      </p>
      <ListaConquistas conquistas={conquistas} />
      <p className="fonte-dados">
        Lista e requisitos: <a href={dados._fonte.url} target="_blank" rel="noopener noreferrer">{dados._fonte.nome}</a> (
        {dados._fonte.licenca}), traduzidos pela Rota Leonida. Nomes das conquistas em inglês, como no jogo.
      </p>
      <p>
        <Link href="/easter-eggs">Easter eggs e segredos →</Link>
      </p>
    </Pagina>
  );
}
