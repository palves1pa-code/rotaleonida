import "server-only";
// Qual checkout usar: Brasil (Mercado Pago, R$) ou exterior (Stripe, US$).
import type { Regiao } from "@/lib/passe-preco";
import { configurado } from "./passe";
import { stripeConfigurado } from "./stripe";

/** País do visitante pelo IP (a Vercel envia x-vercel-ip-country); a escolha manual do usuário tem prioridade */
export function regiaoDoPedido(req: Request, escolhida?: string | null): Regiao {
  const mp = configurado();
  const st = stripeConfigurado();
  if (escolhida === "int" && st) return "int";
  if (escolhida === "br" && mp) return "br";
  const pais = req.headers.get("x-vercel-ip-country");
  if (pais && pais !== "BR" && st) return "int";
  return mp || !st ? "br" : "int";
}

/** Quais regiões têm pagamento disponível agora */
export const regioesDisponiveis = (): Regiao[] => [...(configurado() ? (["br"] as const) : []), ...(stripeConfigurado() ? (["int"] as const) : [])];
