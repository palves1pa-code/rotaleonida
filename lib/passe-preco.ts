/** Preço do Passe Leonida (pagamento único). O servidor usa estes valores no checkout. */
/** Brasil: reais, pelo Mercado Pago */
export const PRECO_PASSE = 14.9;
export const PRECO_CHEIO = 19.9;
/** Fora do Brasil: dólares, pela Stripe (imposto, quando houver, já incluso) */
export const PRECO_USD = 4.99;
export const PRECO_USD_CHEIO = 6.99;

export type Regiao = "br" | "int";
