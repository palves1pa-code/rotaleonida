import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { CONTATO } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Quais dados a Rota Leonida guarda, para quê, por quanto tempo e como apagar.",
  alternates: { canonical: "/privacidade" },
};

export default function Privacidade() {
  return (
    <Pagina>
      <span className="rotulo-placa">Atualizada em 3 de dezembro de 2026</span>
      <h1>Política de Privacidade</h1>
      <p>
        A Rota Leonida é um mapa interativo de GTA VI feito por fãs. O mapa é gratuito; alguns recursos extras fazem parte
        do Passe Leonida, um pagamento único opcional. Esta página explica quais dados guardamos e o que você pode fazer
        com eles.
      </p>

      <h2>Sem conta</h2>
      <p>
        Dá para navegar no mapa sem fazer login. Nesse caso, o que fica guardado no seu aparelho (como pinos, preferências e
        marcações antigas) fica só no navegador. Nada disso é enviado para nós.
      </p>

      <h2>Com login do Google</h2>
      <p>Se você escolher entrar com sua conta Google, guardamos:</p>
      <ul>
        <li>nome, e-mail e foto da conta Google, para identificar você e mostrar sua conta no site;</li>
        <li>
          seu progresso no mapa: locais achados, missões concluídas, favoritos, pinos, notas, arsenais e o capítulo do
          anti-spoiler;
        </li>
        <li>se você usar o teste grátis do Passe, a data e a hora em que ele começou (o teste vale uma vez por conta).</li>
      </ul>
      <p>
        Usamos esses dados para salvar seu progresso e deixá-lo disponível em qualquer aparelho em que você entrar. O e-mail
        também pode ser usado, poucas vezes, para avisos sobre a sua conta e novidades do site. Para não receber mais, é só
        responder pedindo para sair. Não acessamos seus contatos, e-mails, arquivos nem qualquer outro dado da sua conta Google.
      </p>

      <h2>Se você comprar o Passe Leonida</h2>
      <p>
        O pagamento é feito no Mercado Pago (Pix ou cartão). Os dados de pagamento, como número do cartão e CPF, são
        informados direto ao Mercado Pago e nunca passam por nós. Recebemos do Mercado Pago só o número do pagamento, o
        valor, a forma de pagamento (Pix ou cartão) e a situação (aprovado, pendente, reembolsado), e guardamos isso junto
        da sua conta para liberar o Passe. Esses registros são mantidos pelo prazo exigido pela legislação fiscal e de
        defesa do consumidor, mesmo que você apague o progresso.
      </p>

      <h2>Se você pedir ajuda pelo WhatsApp</h2>
      <p>
        O botão &quot;Comprei e não liberou?&quot; abre uma conversa no WhatsApp com a mensagem pronta e o e-mail da sua conta.
        O que você mandar ali (como o comprovante do pagamento) é usado só para conferir a compra e liberar seu Passe.
      </p>

      <h2>Quem tem acesso</h2>
      <p>
        Seu progresso e os dados da sua conta só são vistos por você e pela administração da Rota Leonida, que usa um painel
        interno para dar suporte e liberar o Passe (por exemplo, para ver se um pagamento foi aprovado). Os dados ficam armazenados no Supabase (banco de dados e login) e o site é hospedado
        na Vercel, e os pagamentos são processados pelo Mercado Pago, que funcionam como nossos fornecedores. Não vendemos, alugamos nem compartilhamos seus
        dados com mais ninguém, e não usamos seus dados para publicidade.
      </p>

      <h2>Medição de audiência</h2>
      <p>
        Para saber quantas pessoas usam o site e quais páginas ajudam mais, usamos o Vercel Web Analytics, que conta visitas
        de forma agregada (página, site de origem, país e tipo de aparelho), sem cookies e sem identificar você.
      </p>
      <p>
        Também usamos o Microsoft Clarity para entender como o site é usado: onde as pessoas clicam, até onde rolam as
        páginas e gravações anônimas da navegação. Ele usa cookies próprios, mascara o texto digitado e não recebe seu nome
        nem seu e-mail. Os dados ficam com
        a Microsoft, de acordo com a{" "}
        <a href="https://privacy.microsoft.com/pt-br/privacystatement" target="_blank" rel="noopener noreferrer">
          política de privacidade dela
        </a>
        .
      </p>

      <h2>Cookies e armazenamento local</h2>
      <p>
        Usamos o armazenamento do navegador para guardar suas marcações e, se você entrar, a sessão de login. Fora a medição
        de audiência descrita acima, não usamos cookies de rastreamento, e nunca de publicidade.
      </p>

      <h2>Por quanto tempo</h2>
      <p>Guardamos seus dados enquanto sua conta existir na Rota Leonida, ou até você pedir para apagar.</p>

      <h2>Como apagar seus dados</h2>
      <p>
        Com login, abra o menu da sua conta (sua foto, no topo do mapa) e toque em <b>Apagar meus dados da nuvem</b>: o
        progresso salvo na nuvem é apagado na hora. Para apagar também o registro da sua conta (nome, e-mail e foto), escreva
        para <a href={`mailto:${CONTATO}`}>{CONTATO}</a> com o e-mail da conta Google que você usou.
      </p>
      <p>
        Você também pode remover o acesso da Rota Leonida à sua conta Google a qualquer momento em{" "}
        <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener noreferrer">
          myaccount.google.com/connections
        </a>
        .
      </p>

      <h2>Contato</h2>
      <p>
        Dúvidas sobre esta política: <a href={`mailto:${CONTATO}`}>{CONTATO}</a>.
      </p>
      <p>
        <Link prefetch={false} href="/termos">Termos de uso e do Passe Leonida →</Link> · <Link prefetch={false} href="/sobre">Sobre, créditos e licenças →</Link>
      </p>
    </Pagina>
  );
}
