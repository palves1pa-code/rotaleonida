import { bancoConfigurado } from "@/lib/servidor/passe";
import { assinaturaStripeValida, stripeConfigurado, tratarEventoStripe } from "@/lib/servidor/stripe";

/** POST /api/passe/stripe — aviso (webhook) da Stripe: compra concluída, reembolso, contestação */
export async function POST(req: Request) {
  if (!stripeConfigurado() || !bancoConfigurado()) return new Response("indisponivel", { status: 503 });
  const corpo = await req.text();
  if (!assinaturaStripeValida(corpo, req.headers.get("stripe-signature"))) return new Response("assinatura", { status: 400 });
  try {
    await tratarEventoStripe(JSON.parse(corpo));
    return new Response("ok", { status: 200 });
  } catch (e) {
    console.error("webhook da Stripe", e);
    // 500 faz a Stripe tentar de novo mais tarde
    return new Response("erro", { status: 500 });
  }
}
