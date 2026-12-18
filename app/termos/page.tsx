import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { CONTATO } from "@/lib/site";
import { AVISO_LEGAL } from "@/lib/marca";
import { precoPasse, precoUsd } from "@/lib/passe-preco";

export const metadata: Metadata = {
  title: "Termos de uso",
  description: "Regras de uso da Rota Leonida e condições do Passe Leonida (pagamento único).",
  alternates: { canonical: "/termos" },
};

const preco = `R$ ${precoPasse().toFixed(2).replace(".", ",")}`;

export default function Termos() {
  return (
    <Pagina>
      <span className="rotulo-placa">Atualizados em 3 de dezembro de 2026</span>
      <h1>Termos de uso</h1>
      <p>
        A Rota Leonida é um mapa interativo de GTA VI feito por fãs. {AVISO_LEGAL} Usando o site, você concorda com estes
        termos.
      </p>

      <h2>O que é grátis</h2>
      <p>
        O mapa, a busca, os filtros, as fichas dos locais, as páginas de roupas, arsenal e regiões e o login com o Google
        são gratuitos.
      </p>

      <h2>Indique e ganhe</h2>
      <p>
        Cada conta tem um link de indicação. Quando 5 pessoas comprarem o Passe por ele, quem indicou recebe o Passe sem
        custo. Quem já tem o Passe recebe 10% do valor de cada compra feita pelo seu link, pago por PIX (vendas em dólar são
        convertidas para reais por uma taxa fixa definida por nós). Uma compra só conta depois de 7 dias sem reembolso. O saque
        mínimo é de R$ 20 e o PIX é feito em até 5 dias úteis após o pedido, para a chave cadastrada pelo titular da conta.
        Não vale indicar a si mesmo nem usar contas falsas ou compras reembolsadas; nesses casos a indicação e a comissão são
        canceladas. As regras do programa podem mudar, sem afetar comissões já confirmadas.
      </p>

      <h2>Passe Leonida</h2>
      <p>
        O Passe Leonida é um pagamento único de <b>{preco}</b> no Brasil (ou <b>US$ {precoUsd().toFixed(2)}</b> fora do Brasil) que libera, na sua conta Google, os recursos marcados com o
        selo “Passe”, entre eles: traçar rotas no mapa,
        o ranking dos carros raros, as armas lendárias, pinos ilimitados e o mapa sem internet. Não é assinatura: não há
        cobrança recorrente. O preço de lançamento vale até 31/12/2026; depois disso, o preço passa a ser o cheio. Salvar o
        progresso na nuvem (locais achados, missões, conquistas e favoritos) é grátis para quem entra com a conta Google.
      </p>
      <ul>
        <li>
          <b>Pagamento:</b> no Brasil, feito no Mercado Pago, por Pix ou cartão. Fora do Brasil, feito na Stripe, em dólar, com
          cartão internacional, Apple Pay ou Google Pay. O Passe é
          liberado assim que o pagamento é confirmado.
        </li>
        <li>
          <b>“Para sempre”:</b> o Passe vale enquanto a Rota Leonida estiver no ar, incluindo os recursos do Passe que forem
          lançados depois, sem pagar de novo.
        </li>
        <li>
          <b>7 dias para desistir:</b> se não gostar, peça o reembolso em até 7 dias depois da compra escrevendo para{" "}
          <a href={`mailto:${CONTATO}`}>{CONTATO}</a> com o e-mail da conta Google usada. Devolvemos o valor integral pelo
          mesmo meio de pagamento (Mercado Pago ou Stripe) e o Passe é desativado.
        </li>
        <li>
          <b>Uso pessoal:</b> o Passe é da conta que comprou e não pode ser revendido ou compartilhado.
        </li>
      </ul>

      <h2>Informações do jogo</h2>
      <p>
        As informações do mapa vêm de fontes da comunidade e de observação do jogo, creditadas em{" "}
        <Link prefetch={false} href="/sobre">Sobre e créditos</Link>. Fazemos o possível para mantê-las corretas, mas podem conter erros ou
        mudar com atualizações do jogo.
      </p>

      <h2>Mudanças</h2>
      <p>
        Podemos atualizar estes termos; a data no topo mostra a versão em vigor. Mudanças nunca retiram o que já foi
        comprado.
      </p>

      <h2>Contato</h2>
      <p>
        <a href={`mailto:${CONTATO}`}>{CONTATO}</a> · <Link prefetch={false} href="/privacidade">Política de Privacidade</Link>
      </p>
    </Pagina>
  );
}
