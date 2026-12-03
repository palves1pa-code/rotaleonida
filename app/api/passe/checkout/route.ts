import { configurado, criarCheckout, passeDoUsuario, usuarioDoPedido } from "@/lib/servidor/passe";

/** POST /api/passe/checkout — cria o pagamento do Passe para o usuário logado e devolve a URL do Mercado Pago */
export async function POST(req: Request) {
  if (!configurado()) return Response.json({ erro: "pagamento_indisponivel" }, { status: 503 });
  const user = await usuarioDoPedido(req);
  if (!user) return Response.json({ erro: "precisa_login" }, { status: 401 });
  if (await passeDoUsuario(user.id)) return Response.json({ jaTem: true });
  try {
    const url = await criarCheckout(user, new URL(req.url).origin);
    return Response.json({ url });
  } catch (e) {
    console.error("checkout do passe", e);
    return Response.json({ erro: "falha_mercado_pago" }, { status: 502 });
  }
}
