import { assinaturaValida, configurado, processarPagamento } from "@/lib/servidor/passe";

/** POST /api/passe/webhook — aviso do Mercado Pago quando um pagamento muda de status */
export async function POST(req: Request) {
  if (!configurado()) return new Response("indisponivel", { status: 503 });
  const url = new URL(req.url);
  const corpo = (await req.json().catch(() => ({}))) as { type?: string; topic?: string; data?: { id?: string | number } };
  const tipo = corpo.type ?? corpo.topic ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const id = String(url.searchParams.get("data.id") ?? corpo.data?.id ?? url.searchParams.get("id") ?? "");
  if (tipo !== "payment" || !/^\d+$/.test(id)) return new Response("ignorado", { status: 200 });
  if (!assinaturaValida(req, id)) return new Response("assinatura", { status: 401 });
  try {
    await processarPagamento(id);
    return new Response("ok", { status: 200 });
  } catch (e) {
    console.error("webhook do passe", e);
    // 500 faz o Mercado Pago tentar de novo mais tarde
    return new Response("erro", { status: 500 });
  }
}
