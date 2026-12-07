import { bancoConfigurado, usuarioDoPedido } from "@/lib/servidor/passe";
import { pedirSaque, resumoDoIndicador, salvarPix } from "@/lib/servidor/indicacoes";

/** GET /api/indicacao — link, progresso, comissões e saques do usuário logado */
export async function GET(req: Request) {
  if (!bancoConfigurado()) return Response.json({ erro: "indisponivel" }, { status: 503 });
  const user = await usuarioDoPedido(req);
  if (!user) return Response.json({ erro: "precisa_login" }, { status: 401 });
  try {
    return Response.json(await resumoDoIndicador(user.id), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("indicação resumo", e);
    return Response.json({ erro: "falha" }, { status: 500 });
  }
}

/** POST /api/indicacao { acao: "pix", tipo, chave, nome } | { acao: "saque" } */
export async function POST(req: Request) {
  if (!bancoConfigurado()) return Response.json({ erro: "indisponivel" }, { status: 503 });
  const user = await usuarioDoPedido(req);
  if (!user) return Response.json({ erro: "precisa_login" }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as { acao?: string; tipo?: string; chave?: string; nome?: string };
  try {
    const r = b.acao === "pix" ? await salvarPix(user.id, b.tipo, b.chave, b.nome) : b.acao === "saque" ? await pedirSaque(user.id) : "pedido_invalido";
    return Response.json(r === "ok" ? { ok: true } : { erro: r }, { status: r === "ok" ? 200 : 400 });
  } catch (e) {
    console.error("indicação ação", e);
    return Response.json({ erro: "falha" }, { status: 500 });
  }
}
