import { regiaoDoPedido, regioesDisponiveis } from "@/lib/servidor/regiao";

/** GET /api/passe/preco — em qual moeda mostrar o Passe para este visitante (pelo país do IP) */
export function GET(req: Request) {
  return Response.json(
    { regiao: regiaoDoPedido(req), disponiveis: regioesDisponiveis() },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
