import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { CONTATO } from "@/lib/site";

export const metadata: Metadata = {
  title: "Regras da comunidade",
  description: "O que pode e o que não pode nos Looks da galera e no Flagra, a rede de prints da Rota Leonida: posts, comentários e perfis.",
  alternates: { canonical: "/regras-da-comunidade" },
};

export default function RegrasComunidade() {
  return (
    <Pagina>
      <span className="rotulo-placa">Atualizadas em 17 de dezembro de 2026</span>
      <h1>Regras da comunidade</h1>
      <p>
        Os Looks da galera e o Flagra são feitos pelos jogadores. Todo print passa por uma pessoa da equipe antes de
        aparecer para os outros. Comentários aparecem na hora, mas podem ser denunciados e apagados. Estas regras valem
        para tudo que você envia: prints, legendas, comentários, bio e nome de usuário.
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
        O look ou post é recusado e você vê o motivo (em “Meus looks” ou nas notificações do Flagra). Comentários que
        quebram as regras são apagados. Quem insiste pode ter a conta bloqueada para postar, comentar e seguir. Algo já
        publicado pode sair do ar se alguém mostrar que quebra estas regras.
      </p>

      <h2>Seus prints, seus direitos</h2>
      <p>
        O print continua sendo seu. Ao enviar, você deixa a Rota Leonida mostrá-lo no site junto com as peças que marcou.
        Você pode apagar um look (em “Meus looks”), um post ou um comentário a qualquer momento, e ele some do site e do
        nosso armazenamento. Para
        apagar tudo, veja a <Link prefetch={false} href="/privacidade">política de privacidade</Link>.
      </p>

      <h2>Viu algo errado?</h2>
      <p>
        No Flagra, toque na bandeirinha do post, comentário ou perfil para denunciar. Nos looks, escreva para{" "}
        <a href={`mailto:${CONTATO}`}>{CONTATO}</a> com o título. Olhamos tudo e tiramos do ar o que quebrar as regras.
      </p>
    </Pagina>
  );
}
