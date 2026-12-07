/** Preço do Passe Leonida (pagamento único). O servidor usa estes valores no checkout. */
/** Preço de lançamento vale até o fim de 31/12/2026 (horário de Brasília); depois volta ao preço cheio sozinho. */
export const FIM_LANCAMENTO = Date.parse("2026-12-31T23:59:59-03:00");
export const lancamentoAtivo = (agora = Date.now()) => agora <= FIM_LANCAMENTO;

/** Brasil: reais, pelo Mercado Pago */
export const PRECO_LANCAMENTO = 14.9;
export const PRECO_CHEIO = 19.9;
/** Fora do Brasil: dólares, pela Stripe (imposto, quando houver, já incluso) */
export const PRECO_USD_LANCAMENTO = 4.99;
export const PRECO_USD_CHEIO = 6.99;

/** Preço válido agora */
export const precoPasse = (agora = Date.now()) => (lancamentoAtivo(agora) ? PRECO_LANCAMENTO : PRECO_CHEIO);
export const precoUsd = (agora = Date.now()) => (lancamentoAtivo(agora) ? PRECO_USD_LANCAMENTO : PRECO_USD_CHEIO);
/** Menor valor aceito na confirmação do pagamento (quem abriu o checkout no lançamento paga o preço de lançamento) */
export const PRECO_MINIMO = PRECO_LANCAMENTO;

export type Regiao = "br" | "int";
