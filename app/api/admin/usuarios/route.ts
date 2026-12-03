import { exigirAdmin, listarUsuarios } from "@/lib/servidor/admin";

export const dynamic = "force-dynamic";

/** GET /api/admin/usuarios — todos os usuários com o status do Passe (só admin) */
export async function GET(req: Request) {
  const a = await exigirAdmin(req);
  if (a.erro) return a.erro;
  try {
    return Response.json({ usuarios: await listarUsuarios() }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("admin usuarios", e);
    return Response.json({ erro: "falha" }, { status: 500 });
  }
}
