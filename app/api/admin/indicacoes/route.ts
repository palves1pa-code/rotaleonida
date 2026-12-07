import { exigirAdmin } from "@/lib/servidor/admin";
import { marcarSaque, painelIndicacoesAdmin } from "@/lib/servidor/indicacoes";

/** GET /api/admin/indicacoes — saques pedidos e ranking de quem indica (só admin) */
export async function GET(req: Request) {
  const a = await exigirAdmin(req);
  if (a.erro) return a.erro;
  try {
    return Response.json(await painelIndicacoesAdmin(), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("admin indicações", e);
    return Response.json({ erro: "falha" }, { status: 500 });
  }
}

/** POST /api/admin/indicacoes { id, status: "pago" | "recusado", observacao? } */
export async function POST(req: Request) {
  const a = await exigirAdmin(req);
  if (a.erro) return a.erro;
  const { id, status, observacao } = (await req.json().catch(() => ({}))) as { id?: string; status?: string; observacao?: string };
  if (!id || !/^[0-9a-f-]{36}$/i.test(id) || (status !== "pago" && status !== "recusado")) return Response.json({ erro: "pedido_invalido" }, { status: 400 });
  await marcarSaque(id, status, a.user.email ?? a.user.id, observacao?.slice(0, 300) ?? null);
  return Response.json({ ok: true });
}
