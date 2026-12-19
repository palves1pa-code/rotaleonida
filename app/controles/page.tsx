import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { ControlesApp } from "@/components/controles/ControlesApp";
import { FONTES } from "@/lib/controles";

export const metadata: Metadata = {
  title: "Controles do GTA 6: todos os comandos de PS5 e Xbox e macetes escondidos",
  description:
    "Controle interativo com todos os comandos do GTA 6 no PlayStation e no Xbox: a pé, mira, luta, carro, avião, parceiro, celular, esportes e 36 macetes que o tutorial não ensina.",
  alternates: { canonical: "/controles" },
};

export default function Controles() {
  return (
    <Pagina>
      <span className="rotulo-placa">Guia · atualizado em 19 de dezembro de 2026</span>
      <h1>Controles do GTA 6: todos os comandos e macetes</h1>
      <p>
        Escolha o console e a situação, depois toque num botão do controle para ver o que ele faz. Embaixo estão as
        tabelas completas e os macetes que o jogo não explica. Tudo no esquema <b>Padrão</b>.
      </p>
      <ControlesApp />
      <h2>Fontes</h2>
      <p className="ctl-nota">
        A Rockstar não publicou uma página oficial de controles fora do jogo. Estas tabelas vêm das telas de esquema
        de controle transcritas por guias, cruzadas entre si. Onde só uma fonte relata, aparece <b>relato</b>; onde
        ainda não há confirmação em guia, aparece <b>a confirmar</b>. A tela Configurações → Esquema de controle no
        jogo é a palavra final.
      </p>
      <ul>
        {FONTES.map((f) => (
          <li key={f.nome}>
            {f.url ? (
              <a href={f.url} target="_blank" rel="noopener noreferrer">{f.nome}</a>
            ) : (
              f.nome
            )}
          </li>
        ))}
      </ul>
    </Pagina>
  );
}
