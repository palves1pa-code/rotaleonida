import "server-only";
// Passe Leonida para quem está fora do Brasil: Stripe Checkout em dólar.
// Variáveis (cadastradas na Vercel, nunca no código):
//   STRIPE_SECRET_KEY       chave secreta (sk_live_... em produção, sk_test_... em teste)
//   STRIPE_WEBHOOK_SECRET   segredo do webhook (whsec_...) do endpoint /api/passe/stripe
//   STRIPE_PRICE_ID         (opcional) preço cadastrado no painel da Stripe; sem ele, usa precoUsd()
//   STRIPE_IMPOSTO          (opcional) "1" liga o imposto automático (Stripe Tax). Desligado por padrão:
//                           o Stripe Tax não aceita contas do Brasil (testado em 12/2026)
//   STRIPE_FATURA           (opcional) "1" gera fatura (Invoicing) para cada compra
import { createHmac, timingSafeEqual } from "node:crypto";
import { lancamentoAtivo, precoUsd } from "@/lib/passe-preco";
import { ativarPasse, marcarReembolso, registrarPagamento } from "./passe";

const API = "https://api.stripe.com/v1";
const PRODUTO = "passe-leonida";

export const stripeConfigurado = () => Boolean(process.env.STRIPE_SECRET_KEY);

/** Corpo application/x-www-form-urlencoded no formato da Stripe (a[b][c]=valor) */
function formulario(obj: Record<string, unknown>, prefixo = "", saida = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const chave = prefixo ? `${prefixo}[${k}]` : k;
    if (Array.isArray(v)) v.forEach((item, i) => (typeof item === "object" ? formulario(item as Record<string, unknown>, `${chave}[${i}]`, saida) : saida.append(`${chave}[${i}]`, String(item))));
    else if (typeof v === "object") formulario(v as Record<string, unknown>, chave, saida);
    else saida.append(chave, String(v));
  }
  return saida;
}

async function stripe<T>(caminho: string, corpo?: Record<string, unknown>, idempotencia?: string): Promise<T> {
  const r = await fetch(API + caminho, {
    method: corpo ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      ...(corpo ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      ...(idempotencia ? { "Idempotency-Key": idempotencia } : {}),
    },
    body: corpo ? formulario(corpo) : undefined,
    cache: "no-store",
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Stripe ${r.status}: ${j?.error?.message ?? "erro"}`);
  return j as T;
}

type Sessao = {
  id: string;
  url: string | null;
  client_reference_id: string | null;
  payment_status: "paid" | "unpaid" | "no_payment_required";
  status: "open" | "complete" | "expired";
  payment_intent: string | null;
  amount_total: number | null;
  currency: string | null;
  metadata: Record<string, string> | null;
  created: number;
};

/** Cria a sessão de pagamento da Stripe e devolve o endereço do checkout */
export async function criarCheckoutStripe(user: { id: string; email?: string | null }, origem: string) {
  // No preço de lançamento o valor vem do código (precoUsd), mesmo com STRIPE_PRICE_ID cadastrado.
  const item = process.env.STRIPE_PRICE_ID && !lancamentoAtivo()
    ? { price: process.env.STRIPE_PRICE_ID, quantity: 1 }
    : {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(precoUsd() * 100),
          // preço final para o comprador: o imposto, quando houver, já está dentro
          tax_behavior: "inclusive",
          product_data: {
            name: "Rota Leonida Pass",
            description: "Lifetime access to Rota Leonida Pass features (progress sync, routes, offline map and more).",
            // serviço digital (software/SaaS para pessoa física)
            tax_code: "txcd_10000000",
          },
        },
      };
  const base = {
    mode: "payment",
    line_items: [item],
    client_reference_id: user.id,
    customer_email: user.email ?? undefined,
    metadata: { user_id: user.id, produto: PRODUTO },
    payment_intent_data: { metadata: { user_id: user.id, produto: PRODUTO }, statement_descriptor_suffix: "LEONIDA" },
    success_url: `${origem}/passe?resultado=aprovado&sessao={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origem}/passe?resultado=cancelado`,
    locale: "auto",
    ...(process.env.STRIPE_FATURA === "1" ? { invoice_creation: { enabled: true } } : {}),
  };
  const chave = `passe-${user.id}-${Math.floor(Date.now() / 60000)}`;
  if (process.env.STRIPE_IMPOSTO === "1") {
    try {
      const s = await stripe<Sessao>("/checkout/sessions", { ...base, automatic_tax: { enabled: true } }, chave + "-imposto");
      return s.url!;
    } catch (e) {
      // Stripe Tax ainda não configurado no painel (endereço de origem): cobra sem imposto e avisa no log
      console.error("Stripe Tax indisponível, seguindo sem imposto automático:", (e as Error).message);
    }
  }
  const s = await stripe<Sessao>("/checkout/sessions", base, chave);
  return s.url!;
}

/** Lê a sessão direto na Stripe (fonte da verdade) e libera o Passe se estiver paga */
export async function processarSessao(id: string, donoEsperado?: string) {
  const s = await stripe<Sessao>(`/checkout/sessions/${encodeURIComponent(id)}`);
  const userId = s.client_reference_id ?? s.metadata?.user_id ?? null;
  if (!userId || s.metadata?.produto !== PRODUTO || (donoEsperado && userId !== donoEsperado)) return { status: s.payment_status, ativo: false };
  const pagamentoId = s.payment_intent ?? s.id;
  const valor = (s.amount_total ?? 0) / 100;
  const moeda = (s.currency ?? "usd").toUpperCase();
  await registrarPagamento({ pagamentoId, userId, status: s.payment_status === "paid" ? "approved" : s.status, valor, metodo: "stripe", moeda });
  if (s.payment_status === "paid") {
    await ativarPasse({ userId, pagamentoId, valor, metodo: "stripe", moeda, pagoEm: new Date(s.created * 1000).toISOString() });
    return { status: "approved", ativo: true };
  }
  return { status: s.payment_status, ativo: false };
}

/** Confere a assinatura do webhook (cabeçalho Stripe-Signature: t=...,v1=...) */
export function assinaturaStripeValida(corpo: string, cabecalho: string | null) {
  const segredo = process.env.STRIPE_WEBHOOK_SECRET;
  if (!segredo || !cabecalho) return false;
  const partes = cabecalho.split(",").map((p) => p.split("=", 2) as [string, string]);
  const t = partes.find(([k]) => k === "t")?.[1];
  const assinaturas = partes.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !assinaturas.length) return false;
  // até 5 minutos de diferença (evita reenvio de aviso antigo)
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const esperado = Buffer.from(createHmac("sha256", segredo).update(`${t}.${corpo}`).digest("hex"));
  return assinaturas.some((v) => {
    const b = Buffer.from(v);
    return b.length === esperado.length && timingSafeEqual(b, esperado);
  });
}

type Evento = { type: string; data: { object: { id: string; object: string; payment_intent?: string | null } } };

/** Trata um aviso da Stripe: compra concluída libera o Passe; reembolso ou contestação perdida desliga */
export async function tratarEventoStripe(evento: Evento) {
  const o = evento.data.object;
  switch (evento.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await processarSessao(o.id);
      break;
    case "charge.refunded":
    case "charge.dispute.funds_withdrawn":
      if (o.payment_intent) await marcarReembolso(o.payment_intent, evento.type === "charge.refunded" ? "refunded" : "charged_back");
      break;
  }
}
