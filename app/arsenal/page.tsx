import type { Metadata } from "next";
import Link from "next/link";
import { ArsenalApp } from "@/components/ArsenalApp";
import { Pagina } from "@/components/Pagina";
import dados from "@/data/armas.json";

export const metadata: Metadata = {
  title: "Arsenal: armas do GTA 6 e montagem de loadout (beta)",
  description: `As ${dados.armas.length} armas do GTA 6 por tipo, com preço, como conseguir, variantes únicas, montagem de arsenal e marcação no mapa de onde cada arma está. Versão beta.`,
  alternates: { canonical: "/arsenal" },
};

export default function PaginaArsenal() {
  return (
    <Pagina>
      <p className="migalhas">
        <Link prefetch={false} href="/armeiro">← Armeiro</Link>
      </p>
      <p className="selo-beta">BETA · em desenvolvimento</p>
      <h1>Arsenal</h1>
      <p>
        Monte o que você leva consigo, no carro e no esconderijo, escolha acessórios e compartilhe com a galera. Achou uma
        arma pelo mapa? Use <b>Marcar no mapa</b> para guardar onde ela está.
      </p>
      <p className="aviso-dados">
        Em desenvolvimento: preço e forma de conseguir vêm de uma só fonte (GTABase) na maioria das armas, e ainda não temos
        a lista de acessórios de cada arma. Armas marcadas &quot;a confirmar&quot; podem não existir no jogo final. Atributos
        (dano, alcance, precisão, manuseio) estão no <Link prefetch={false} href="/armeiro">Armeiro</Link>. Os locais que você marca ficam
        salvos só no seu aparelho. Onde comprar: <Link prefetch={false} href="/?categoria=armas">lojas de armas no mapa</Link>.
      </p>
      <ArsenalApp />
      <p className="fonte-dados">
        Lista de armas:{" "}
        <a href={dados.fonteUrl} target="_blank" rel="noopener noreferrer">
          GTA Wiki
        </a>{" "}
        (CC BY-SA), nomes de tipos e de armas genéricas traduzidos. Preço na loja, como conseguir e variantes:{" "}
        <a href="https://www.gtabase.com/gta-6/weapons/" target="_blank" rel="noopener noreferrer">
          GTABase
        </a>{" "}
        (uso autorizado). Fotos das armas: GTABase e GTA Boss (uso autorizado). Local das variantes no mapa: Map Genie (uso autorizado). Nas armas sem foto, silhuetas: arte própria da Rota Leonida, genéricas por
        tipo (não representam o modelo exato do jogo).
      </p>
    </Pagina>
  );
}
