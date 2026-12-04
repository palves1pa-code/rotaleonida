import { bancoConfigurado, configurado, passeDoUsuario, processarPagamento, usuarioDoPedido } from "@/lib/servidor/passe";
import { processarSessao, stripeConfigurado } from "@/lib/servidor/stripe";

/**
 * POST /api/passe/confirmar { pagamento?: string } — chamado na volta do checkout.
 * Confere direto no provedor (não depende do aviso ter chegado) e diz se o passe está ativo.
 * pagamento: id do Mercado Pago (só números) ou sessão da Stripe (cs_...).
 */
export async function POST(req: Request) {
  if (!bancoConfigurado()) return Response.json({ erro: "pagamento_indisponivel" }, { status: 503 });
  const user = await usuarioDoPedido(req);
  if (!user) return Response.json({ erro: "precisa_login" }, { status: 401 });
  const { pagamento } = (await req.json().catch(() => ({}))) as { pagamento?: string };
  try {
    let r: { status: string; ativo: boolean } | null = null;
    if (pagamento && /^\d+$/.test(pagamento) && configurado()) r = await processarPagamento(pagamento, user.id);
    else if (pagamento && /^cs_\w+$/.test(pagamento) && stripeConfigurado()) r = await processarSessao(pagamento, user.id);
    if (r?.ativo) return Response.json({ ativo: true, status: r.status });
    return Response.json({ ativo: await passeDoUsuario(user.id), status: r?.status });
  } catch (e) {
    console.error("confirmar passe", e);
    return Response.json({ ativo: await passeDoUsuario(user.id), erro: "falha_pagamento" });
  }
}
