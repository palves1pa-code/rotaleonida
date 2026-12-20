import "server-only";
// Sugestões da comunidade (local novo ou erro num local). Gravadas com a service role;
// o IP só entra como hash, para limitar envios repetidos.
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { usuarioDoPedido } from "./passe";

export const sugestoesDisponiveis = () => Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL);

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const LIMITE_POR_HORA = 8;
const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const numero = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : null);

export type Sugestao = {
  id: string;
  criado_em: string;
  tipo: "novo" | "erro";
  ponto_id: string | null;
  categoria: string | null;
  nome: string | null;
  descricao: string;
  lng: number | null;
  lat: number | null;
  status: "pendente" | "aprovada" | "recusada";
  moderado_por: string | null;
  moderado_em: string | null;
  observacao: string | null;
  email?: string | null;
};

export async function criarSugestao(req: Request): Promise<Response> {
  const c = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!c) return Response.json({ erro: "pedido_invalido" }, { status: 400 });
  // campo escondido do formulário: robôs costumam preencher
  if (texto(c.site, 50)) return Response.json({ ok: true });
  const tipo = c.tipo === "erro" ? "erro" : c.tipo === "novo" ? "novo" : null;
  const descricao = texto(c.descricao, 1000);
  const nome = texto(c.nome, 120) || null;
  const categoria = typeof c.categoria === "string" && CATEGORIA_POR_ID[c.categoria] ? c.categoria : null;
  const pontoId = typeof c.pontoId === "string" && /^[\w:-]{1,80}$/.test(c.pontoId) ? c.pontoId : null;
  const lng = numero(c.lng, -180, 180);
  const lat = numero(c.lat, -90, 90);
  if (!tipo || descricao.length < 3) return Response.json({ erro: "pedido_invalido" }, { status: 400 });
  if (tipo === "novo" && (!nome || lng === null || lat === null)) return Response.json({ erro: "pedido_invalido" }, { status: 400 });
  if (tipo === "erro" && !pontoId) return Response.json({ erro: "pedido_invalido" }, { status: 400 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sem-ip";
  const ipHash = createHash("sha256").update(`rotaleonida:${ip}`).digest("hex").slice(0, 32);
  const sb = db();
  const desde = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await sb.from("sugestoes").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("criado_em", desde);
  if ((count ?? 0) >= LIMITE_POR_HORA) return Response.json({ erro: "muitas" }, { status: 429 });

  const user = await usuarioDoPedido(req).catch(() => null);
  const { error } = await sb.from("sugestoes").insert({
    tipo, ponto_id: pontoId, categoria, nome, descricao, lng, lat, user_id: user?.id ?? null, ip_hash: ipHash,
  });
  if (error) {
    console.error("sugestao", error);
    return Response.json({ erro: "falha" }, { status: 500 });
  }
  return Response.json({ ok: true });
}

/** Locais novos aprovados, para aparecer no mapa de todo mundo */
export async function sugestoesAprovadas() {
  const { data, error } = await db()
    .from("sugestoes")
    .select("id, nome, categoria, descricao, lng, lat")
    .eq("tipo", "novo")
    .eq("status", "aprovada")
    .order("criado_em", { ascending: true })
    .limit(2000);
  if (error) throw error;
  return data ?? [];
}

export async function listarSugestoes(): Promise<Sugestao[]> {
  const sb = db();
  const { data, error } = await sb.from("sugestoes").select("*").order("criado_em", { ascending: false }).limit(500);
  if (error) throw error;
  const ids = [...new Set((data ?? []).map((s) => s.user_id).filter(Boolean))] as string[];
  const emails = new Map<string, string | null>();
  await Promise.all(
    ids.map(async (id) => {
      const { data: u } = await sb.auth.admin.getUserById(id);
      emails.set(id, u.user?.email ?? null);
    }),
  );
  return (data ?? []).map(({ ip_hash: _ip, user_id, ...s }) => ({ ...s, email: user_id ? emails.get(user_id) ?? null : null })) as Sugestao[];
}

export async function moderarSugestao(
  id: string, status: Sugestao["status"], admin: string, observacao: string | null, categoria: string | null,
  edicao: { nome?: unknown; descricao?: unknown } = {},
) {
  const extra: Record<string, string> = categoria && CATEGORIA_POR_ID[categoria] ? { categoria } : {};
  const nome = texto(edicao.nome, 120);
  const descricao = texto(edicao.descricao, 1000);
  if (nome) extra.nome = nome;
  if (descricao.length >= 3) extra.descricao = descricao;
  const { error } = await db()
    .from("sugestoes")
    .update({ status, moderado_por: admin, moderado_em: new Date().toISOString(), observacao, ...extra })
    .eq("id", id);
  if (error) throw error;
}
