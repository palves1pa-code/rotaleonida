import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, Crosshair, ExternalLink, GitCompareArrows, LayoutGrid, Store, Swords } from "lucide-react";
import loja from "@/data/armas-acessorios.json";
import { armasBanco } from "@/lib/servidor/catalogo";
import { Estudio } from "@/components/estudio/Estudio";
import { ArsenalApp } from "@/components/ArsenalApp";
import { Pagina } from "@/components/Pagina";
import { Comparador } from "@/components/montador/Comparador";
import { Montador } from "@/components/montador/Montador";
import { configArmeiro } from "@/lib/montador";

export const metadata: Metadata = {
  title: "Armeiro: atributos, preço e comparador de armas do GTA 6",
  description: "Todas as armas de Leonida com dano, alcance, precisão e manuseio, preço na loja, acessórios conferidos no jogo, munição, comparador e seu arsenal.",
  alternates: { canonical: "/armeiro" },
};

const $ = (n: number) => `$${n.toLocaleString("en-US")}`;

function LojaDeArmas() {
  return (
    <>
      <p className="dica">
        Preços anotados nas nossas gravações da loja de armas do jogo. Lojas que gravamos:{" "}
        {loja.lojas.map((l, i) => (
          <span key={l.nome}>
            {i > 0 && " e "}
            <b>{l.nome}</b> ({l.abas.join(", ")})
          </span>
        ))}
        .
      </p>
      <div className="loja-armas">
        {loja.equipamento.map((g) => (
          <section key={g.grupo} className="montador-slots">
            <h3 className="montador-sub">{g.grupo}</h3>
            <ul className="pecas-precos">
              {g.itens.map((it) => (
                <li key={it.nome} className="pecas-cor">
                  <span>
                    {it.nome}
                    {"nota" in it && it.nota && <small>{it.nota}</small>}
                  </span>
                  <b>{$(it.preco)}</b>
                </li>
              ))}
            </ul>
            {g.nota && <p className="pecas-desc">{g.nota}</p>}
          </section>
        ))}
      </div>
      <h3 className="montador-sub">Como a loja funciona</h3>
      <ul className="loja-notas">
        {loja.notasLoja.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </>
  );
}

export default function PaginaArmeiro() {
  const config = configArmeiro();
  const gravadas = Object.keys(config.acessorios ?? {}).length;
  return (
    <Pagina>
      <h1>Armeiro</h1>
      <p className="h1-sub">
        Escolha a arma, veja os atributos, o preço na loja e como conseguir, e compare com outras. Nas armas que já gravamos na
        loja do jogo, você vê cada acessório com preço e efeito. Quer ver todas por tipo? Abra o{" "}
        <Link prefetch={false} href="/armas">
          banco de armas
        </Link>
        .
      </p>
      <Estudio
        pagina="armeiro"
        abas={[
          { id: "montar", rotulo: "Ver arma", desc: `Atributos, ficha, preço e acessórios (${gravadas} armas conferidas no jogo)`, icone: <Crosshair size={20} />, conta: String(config.bases.length) },
          { id: "loja", rotulo: "Munição e equipamento", desc: "Munição, facas, explosivos e colete: preço na loja", icone: <Store size={20} /> },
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
          loja: <LojaDeArmas />,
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
        (uso autorizado). Acessórios, munição, equipamento e os atributos e preços marcados como conferidos: gravações da loja
        de armas feitas pela Rota Leonida no jogo. Tipo de cada arma: GTA Wiki (CC
        BY-SA). Fotos das armas: GTABase e GTA Boss (uso autorizado). Nas armas sem foto, silhuetas: arte da Rota Leonida.
      </p>
    </Pagina>
  );
}
