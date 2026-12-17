import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { CONTATO } from "@/lib/site";

export const metadata: Metadata = {
  title: "Regras da comunidade",
  description: "O que pode e o que não pode nos looks e prints enviados pelos jogadores na Rota Leonida.",
  alternates: { canonical: "/regras-da-comunidade" },
};

export default function RegrasComunidade() {
  return (
    <Pagina>
      <span className="rotulo-placa">Atualizadas em 17 de dezembro de 2026</span>
      <h1>Regras da comunidade</h1>
      <p>
        Os Looks da galera são feitos pelos jogadores. Todo print passa por uma pessoa da equipe antes de aparecer para os
        outros. Estas regras valem para tudo que você envia.
      </p>

      <h2>Pode</h2>
      <ul>
        <li>Prints que você mesmo tirou no jogo (modo foto, celular do personagem ou captura do console).</li>
        <li>Mostrar o seu personagem com o look, em qualquer lugar de Leonida.</li>
        <li>Título com humor, desde que não ofenda ninguém.</li>
      </ul>

      <h2>Não pode</h2>
      <ul>
        <li>Nudez, conteúdo sexual ou foco em partes do corpo.</li>
        <li>Violência gráfica, gore ou cenas de missão com spoiler forte no título.</li>
        <li>Ofensas, discurso de ódio, assédio ou exposição de outras pessoas.</li>
        <li>Fotos da vida real, de pessoas reais, ou imagens que não sejam do jogo.</li>
        <li>Prints de outras pessoas sem permissão, marcas d&apos;água de outros sites ou artes oficiais.</li>
        <li>Propaganda, links, golpes, venda de contas ou de dinheiro do jogo.</li>
        <li>Dados pessoais no print: nome real, telefone, e-mail, ID de usuário de outra pessoa.</li>
      </ul>

      <h2>O que acontece se quebrar</h2>
      <p>
        O look é recusado e você vê o motivo em “Meus looks”. Quem insiste pode ter a conta bloqueada para enviar. Um
        look já publicado pode sair do ar se alguém mostrar que ele quebra estas regras.
      </p>

      <h2>Seus prints, seus direitos</h2>
      <p>
        O print continua sendo seu. Ao enviar, você deixa a Rota Leonida mostrá-lo no site junto com as peças que marcou.
        Você pode apagar um look a qualquer momento em “Meus looks”, e ele some do site e do nosso armazenamento. Para
        apagar tudo, veja a <Link href="/privacidade">política de privacidade</Link>.
      </p>

      <h2>Viu algo errado?</h2>
      <p>
        Escreva para <a href={`mailto:${CONTATO}`}>{CONTATO}</a> com o título do look. Respondemos e tiramos do ar o que
        quebrar as regras.
      </p>
    </Pagina>
  );
}
