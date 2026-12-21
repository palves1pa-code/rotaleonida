/** Preço do Passe Leonida (pagamento único). O servidor usa estes valores no checkout. */
/** R$ 7,90 / US$ 2,90 desde 21/12/2026 (antes R$ 9,90 / US$ 5,90; sem preço "de/por"). */
export const FIM_LANCAMENTO = Date.parse("2026-12-15T23:59:59-03:00");
export const lancamentoAtivo = (agora = Date.now()) => agora <= FIM_LANCAMENTO;

/** Brasil: reais, pelo Mercado Pago */
export const PRECO_LANCAMENTO = 7.9;
export const PRECO_CHEIO = 7.9;
/** Fora do Brasil: dólares, pela Stripe (imposto, quando houver, já incluso) */
export const PRECO_USD_LANCAMENTO = 2.9;
export const PRECO_USD_CHEIO = 2.9;

/** Preço válido agora */
export const precoPasse = (agora = Date.now()) => (lancamentoAtivo(agora) ? PRECO_LANCAMENTO : PRECO_CHEIO);
export const precoUsd = (agora = Date.now()) => (lancamentoAtivo(agora) ? PRECO_USD_LANCAMENTO : PRECO_USD_CHEIO);
/** Menor valor aceito na confirmação do pagamento (quem abriu o checkout no lançamento paga o preço de lançamento) */
export const PRECO_MINIMO = PRECO_LANCAMENTO;

export type Regiao = "br" | "int";
