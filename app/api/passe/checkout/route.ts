import { bancoConfigurado, criarCheckout, passeDoUsuario, usuarioDoPedido } from "@/lib/servidor/passe";
import { regiaoDoPedido, regioesDisponiveis } from "@/lib/servidor/regiao";
import { criarCheckoutStripe } from "@/lib/servidor/stripe";
import { ligarIndicado } from "@/lib/servidor/indicacoes";

/**
 * POST /api/passe/checkout { regiao?: "br" | "int" } — cria o pagamento do Passe para o usuário logado.
 * Brasil: Mercado Pago (R$, Pix e cartão). Exterior: Stripe (US$, cartão internacional, Apple/Google Pay).
 */
export async function POST(req: Request) {
  if (!bancoConfigurado() || regioesDisponiveis().length === 0) return Response.json({ erro: "pagamento_indisponivel" }, { status: 503 });
  const user = await usuarioDoPedido(req);
  if (!user) return Response.json({ erro: "precisa_login" }, { status: 401 });
  if (await passeDoUsuario(user.id)) return Response.json({ jaTem: true });
  const { regiao: escolhida, ref } = (await req.json().catch(() => ({}))) as { regiao?: string; ref?: string };
  if (ref) await ligarIndicado(user.id, ref).catch((e) => console.error("ligar indicado", e));
  const regiao = regiaoDoPedido(req, escolhida);
  const origem = new URL(req.url).origin;
  try {
    const url = regiao === "int" ? await criarCheckoutStripe(user, origem) : await criarCheckout(user, origem);
    return Response.json({ url, regiao });
  } catch (e) {
    console.error("checkout do passe", regiao, e);
    return Response.json({ erro: regiao === "int" ? "falha_stripe" : "falha_mercado_pago" }, { status: 502 });
  }
}
