import { exigirAdmin } from "@/lib/servidor/admin";
import { listarSugestoes, moderarSugestao } from "@/lib/servidor/sugestoes";

/** GET /api/admin/sugestoes — fila de moderação (só admin) */
export async function GET(req: Request) {
  const a = await exigirAdmin(req);
  if (a.erro) return a.erro;
  try {
    return Response.json({ sugestoes: await listarSugestoes() });
  } catch (e) {
    console.error("admin sugestoes", e);
    return Response.json({ erro: "falha" }, { status: 500 });
  }
}

/** POST /api/admin/sugestoes { id, status, observacao?, categoria?, nome?, descricao? } — aprova ou recusa */
export async function POST(req: Request) {
  const a = await exigirAdmin(req);
  if (a.erro) return a.erro;
  const { id, status, observacao, categoria, nome, descricao } = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id) || !["pendente", "aprovada", "recusada"].includes(status as string)) {
    return Response.json({ erro: "pedido_invalido" }, { status: 400 });
  }
  try {
    await moderarSugestao(id, status as "aprovada", a.user.email ?? a.user.id, typeof observacao === "string" ? observacao.slice(0, 500) : null, typeof categoria === "string" ? categoria : null, { nome, descricao });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("admin moderar", e);
    return Response.json({ erro: "falha" }, { status: 500 });
  }
}
