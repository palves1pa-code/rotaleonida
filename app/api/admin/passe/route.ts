import { definirPasseManual, exigirAdmin } from "@/lib/servidor/admin";

/** POST /api/admin/passe { userId, ativo, observacao? } — libera ou revoga o Passe à mão (só admin) */
export async function POST(req: Request) {
  const a = await exigirAdmin(req);
  if (a.erro) return a.erro;
  const { userId, ativo, observacao } = (await req.json().catch(() => ({}))) as { userId?: string; ativo?: boolean; observacao?: string };
  if (!userId || !/^[0-9a-f-]{36}$/i.test(userId) || typeof ativo !== "boolean") return Response.json({ erro: "pedido_invalido" }, { status: 400 });
  try {
    await definirPasseManual(userId, ativo, observacao ?? null, a.user.email ?? a.user.id);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("admin passe", e);
    return Response.json({ erro: "falha" }, { status: 500 });
  }
}
