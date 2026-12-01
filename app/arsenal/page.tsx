import type { Metadata } from "next";
import Link from "next/link";
import { ArsenalApp } from "@/components/ArsenalApp";
import { Pagina } from "@/components/Pagina";
import dados from "@/data/armas.json";

export const metadata: Metadata = {
  title: "Arsenal: armas do GTA 6 e montagem de loadout (beta)",
  description: `As ${dados.armas.length} armas do GTA 6 por tipo, com montagem de arsenal, acessórios e marcação no mapa de onde cada arma está. Versão beta.`,
  alternates: { canonical: "/arsenal" },
};

export default function PaginaArsenal() {
  return (
    <Pagina>
      <p className="selo-beta">BETA · em desenvolvimento</p>
      <h1>Arsenal</h1>
      <p>
        Monte o que você leva consigo, no carro e no esconderijo, escolha acessórios e compartilhe com a galera. Achou uma
        arma pelo mapa? Use <b>Marcar no mapa</b> para guardar onde ela está.
      </p>
      <p className="aviso-dados">
        Em desenvolvimento: ainda não temos atributos (dano, alcance, cadência) nem a lista de acessórios de cada arma. A
        lista de armas é da comunidade e pode mudar. Os locais que você marca ficam salvos só no seu aparelho. Onde comprar:{" "}
        <Link href="/?categoria=armas">lojas de armas no mapa</Link>.
      </p>
      <ArsenalApp />
      <p className="fonte-dados">
        Lista de armas:{" "}
        <a href={dados.fonteUrl} target="_blank" rel="noopener noreferrer">
          GTA Wiki
        </a>{" "}
        (CC BY-SA), nomes de tipos e de armas genéricas traduzidos. Silhuetas: arte própria da Rota Leonida, genéricas por
        tipo (não representam o modelo exato do jogo).
      </p>
    </Pagina>
  );
}
