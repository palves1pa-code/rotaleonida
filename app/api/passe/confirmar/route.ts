import { configurado, passeDoUsuario, processarPagamento, usuarioDoPedido } from "@/lib/servidor/passe";

/**
 * POST /api/passe/confirmar { pagamento?: string } — chamado na volta do Mercado Pago.
 * Confere o pagamento direto no Mercado Pago (não depende do aviso ter chegado) e diz se o passe está ativo.
 */
export async function POST(req: Request) {
  if (!configurado()) return Response.json({ erro: "pagamento_indisponivel" }, { status: 503 });
  const user = await usuarioDoPedido(req);
  if (!user) return Response.json({ erro: "precisa_login" }, { status: 401 });
  const { pagamento } = (await req.json().catch(() => ({}))) as { pagamento?: string };
  try {
    if (pagamento && /^\d+$/.test(pagamento)) {
      const r = await processarPagamento(pagamento, user.id);
      if (r.ativo) return Response.json({ ativo: true, status: r.status });
      return Response.json({ ativo: await passeDoUsuario(user.id), status: r.status });
    }
    return Response.json({ ativo: await passeDoUsuario(user.id) });
  } catch (e) {
    console.error("confirmar passe", e);
    return Response.json({ ativo: await passeDoUsuario(user.id), erro: "falha_mercado_pago" });
  }
}
