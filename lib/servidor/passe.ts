import "server-only";
// Passe Leonida no servidor: Mercado Pago (Checkout Pro) + gravação no Supabase.
// Variáveis (cadastradas na Vercel, nunca no código):
//   MP_ACCESS_TOKEN            Access Token de produção do Mercado Pago
//   SUPABASE_SERVICE_ROLE_KEY  chave service_role do Supabase (só o servidor grava os passes)
//   MP_WEBHOOK_SECRET          (opcional) assinatura secreta dos avisos do Mercado Pago
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { PRECO_MINIMO, precoPasse } from "@/lib/passe-preco";

const MP = "https://api.mercadopago.com";

export const bancoConfigurado = () => Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL);
/** Mercado Pago (Brasil) pronto para cobrar */
export function configurado() {
  return Boolean(process.env.MP_ACCESS_TOKEN) && bancoConfigurado();
}

function admin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function mp(caminho: string, init?: RequestInit) {
  const r = await fetch(MP + caminho, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Mercado Pago ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}

/** Usuário dono do token de login (Authorization: Bearer <access_token do Supabase>) */
export async function usuarioDoPedido(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await admin().auth.getUser(token);
  return error ? null : data.user;
}

export async function passeDoUsuario(userId: string) {
  const { data } = await admin().from("passes").select("status").eq("user_id", userId).maybeSingle();
  return data?.status === "ativo";
}

/** Cria o pagamento no Mercado Pago e devolve o endereço do checkout */
export async function criarCheckout(user: { id: string; email?: string | null }, origem: string) {
  const pref = await mp("/checkout/preferences", {
    method: "POST",
    headers: { "X-Idempotency-Key": `passe-${user.id}-${Date.now()}` },
    body: JSON.stringify({
      items: [
        {
          id: "passe-leonida",
          title: "Passe Leonida (Rota Leonida)",
          description: "Acesso vitalício aos recursos do Passe Leonida",
          quantity: 1,
          currency_id: "BRL",
          unit_price: precoPasse(),
        },
      ],
      payer: user.email ? { email: user.email } : undefined,
      external_reference: user.id,
      metadata: { user_id: user.id },
      notification_url: `${origem}/api/passe/webhook`,
      back_urls: {
        success: `${origem}/passe?resultado=aprovado`,
        pending: `${origem}/passe?resultado=pendente`,
        failure: `${origem}/passe?resultado=falhou`,
      },
      auto_return: "approved",
      statement_descriptor: "ROTALEONIDA",
    }),
  });
  return pref.init_point as string;
}

type Pagamento = {
  id: number;
  status: string;
  transaction_amount: number;
  external_reference: string | null;
  payment_type_id?: string;
  date_approved?: string | null;
};

/**
 * Lê o pagamento direto no Mercado Pago (fonte da verdade) e atualiza o passe.
 * Devolve o status do pagamento e se o passe ficou ativo.
 */
export async function processarPagamento(id: string, donoEsperado?: string) {
  const p: Pagamento = await mp(`/v1/payments/${encodeURIComponent(id)}`);
  const userId = p.external_reference;
  if (!userId || (donoEsperado && userId !== donoEsperado)) return { status: p.status, ativo: false };
  await registrarPagamento({ pagamentoId: String(p.id), userId, status: p.status, valor: p.transaction_amount, metodo: p.payment_type_id ?? null, moeda: "BRL" });
  if (p.status === "approved" && p.transaction_amount >= PRECO_MINIMO - 0.01) {
    await ativarPasse({ userId, pagamentoId: String(p.id), valor: p.transaction_amount, metodo: p.payment_type_id ?? null, moeda: "BRL", pagoEm: p.date_approved ?? new Date().toISOString() });
    return { status: p.status, ativo: true };
  }
  if (p.status === "refunded" || p.status === "charged_back") await marcarReembolso(String(p.id), p.status);
  return { status: p.status, ativo: false };
}

// ---- gravação comum aos dois provedores (Mercado Pago e Stripe) ----
type Registro = { pagamentoId: string; userId: string; status: string; valor: number; metodo: string | null; moeda: string };

export async function registrarPagamento(r: Registro) {
  await admin().from("pagamentos").upsert({
    pagamento_id: r.pagamentoId,
    user_id: r.userId,
    status: r.status,
    valor: r.valor,
    metodo: r.metodo,
    moeda: r.moeda,
    atualizado_em: new Date().toISOString(),
  });
}

export async function ativarPasse(r: Omit<Registro, "status"> & { pagoEm: string }) {
  await admin().from("passes").upsert({
    user_id: r.userId,
    status: "ativo",
    pagamento_id: r.pagamentoId,
    valor: r.valor,
    metodo: r.metodo,
    moeda: r.moeda,
    origem: r.metodo === "stripe" ? "stripe" : "mercadopago",
    pago_em: r.pagoEm,
    atualizado_em: new Date().toISOString(),
  });
  // Veio por um link de indicação? Registra para quem indicou (Passe grátis ou comissão, depois de 7 dias)
  try {
    const { registrarIndicacao } = await import("./indicacoes");
    await registrarIndicacao({ pagamentoId: r.pagamentoId, compradorId: r.userId, valor: r.valor, moeda: r.moeda });
  } catch (e) {
    console.error("indicação", e);
  }
}

/** Reembolso ou contestação: desliga o Passe só se ele veio deste pagamento */
export async function marcarReembolso(pagamentoId: string, status: string) {
  const db = admin();
  await db.from("pagamentos").update({ status, atualizado_em: new Date().toISOString() }).eq("pagamento_id", pagamentoId);
  await db.from("passes").update({ status: "reembolsado", atualizado_em: new Date().toISOString() }).eq("pagamento_id", pagamentoId);
  const { estornarIndicacao } = await import("./indicacoes");
  await estornarIndicacao(pagamentoId).catch((e) => console.error("estorno da indicação", e));
}

/** Confere a assinatura do aviso do Mercado Pago (se MP_WEBHOOK_SECRET estiver definido) */
export function assinaturaValida(req: Request, dataId: string) {
  const segredo = process.env.MP_WEBHOOK_SECRET;
  if (!segredo) return true;
  const partes = Object.fromEntries(
    (req.headers.get("x-signature") ?? "").split(",").map((p) => p.trim().split("=", 2) as [string, string]),
  );
  if (!partes.ts || !partes.v1) return false;
  const manifesto = `id:${dataId.toLowerCase()};request-id:${req.headers.get("x-request-id") ?? ""};ts:${partes.ts};`;
  const esperado = createHmac("sha256", segredo).update(manifesto).digest("hex");
  const a = Buffer.from(esperado);
  const b = Buffer.from(partes.v1);
  return a.length === b.length && timingSafeEqual(a, b);
}
