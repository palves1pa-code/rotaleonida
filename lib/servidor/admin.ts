import "server-only";
// Painel /admin: lista de usuários e liberação manual do Passe.
// Só quem está na tabela public.admins (cadastrada direto no banco) passa daqui.
import { createClient, type User } from "@supabase/supabase-js";
import { bancoConfigurado, usuarioDoPedido } from "./passe";

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Devolve o admin logado, ou uma resposta de erro pronta */
export async function exigirAdmin(req: Request) {
  // Só precisa do banco (não depende do Mercado Pago estar configurado)
  if (!bancoConfigurado()) return { erro: Response.json({ erro: "indisponivel" }, { status: 503 }) };
  const user = await usuarioDoPedido(req);
  if (!user) return { erro: Response.json({ erro: "precisa_login" }, { status: 401 }) };
  const { data } = await db().from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!data) return { erro: Response.json({ erro: "sem_permissao" }, { status: 403 }) };
  return { user };
}

export type UsuarioAdmin = {
  id: string;
  email: string | null;
  nome: string | null;
  criado: string;
  ultimoLogin: string | null;
  achados: number;
  sincronizado: string | null;
  passe: { status: string; origem: string; valor: number; metodo: string | null; moeda: string; pagoEm: string | null; observacao: string | null } | null;
  pagamentos: { id: string; status: string; valor: number | null; metodo: string | null; em: string }[];
};

export async function listarUsuarios(): Promise<UsuarioAdmin[]> {
  const sb = db();
  const usuarios: User[] = [];
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    usuarios.push(...data.users);
    if (data.users.length < 1000) break;
  }
  const [passes, dados, pags] = await Promise.all([
    sb.from("passes").select("user_id,status,origem,valor,metodo,moeda,pago_em,observacao"),
    sb.from("dados_usuario").select("user_id,achados,atualizado_em"),
    sb.from("pagamentos").select("pagamento_id,user_id,status,valor,metodo,atualizado_em").order("atualizado_em", { ascending: false }),
  ]);
  const porPasse = new Map((passes.data ?? []).map((p) => [p.user_id, p]));
  const porDados = new Map((dados.data ?? []).map((d) => [d.user_id, d]));
  const porPag = new Map<string, UsuarioAdmin["pagamentos"]>();
  for (const p of pags.data ?? []) {
    if (!p.user_id) continue;
    const l = porPag.get(p.user_id) ?? [];
    l.push({ id: p.pagamento_id, status: p.status, valor: p.valor, metodo: p.metodo, em: p.atualizado_em });
    porPag.set(p.user_id, l);
  }
  return usuarios
    .map((u) => {
      const p = porPasse.get(u.id);
      const d = porDados.get(u.id);
      const meta = (u.user_metadata ?? {}) as { full_name?: string; name?: string };
      return {
        id: u.id,
        email: u.email ?? null,
        nome: meta.full_name ?? meta.name ?? null,
        criado: u.created_at,
        ultimoLogin: u.last_sign_in_at ?? null,
        achados: d?.achados?.length ?? 0,
        sincronizado: d?.atualizado_em ?? null,
        passe: p
          ? { status: p.status, origem: p.origem, valor: Number(p.valor), metodo: p.metodo, moeda: p.moeda ?? "BRL", pagoEm: p.pago_em, observacao: p.observacao }
          : null,
        pagamentos: porPag.get(u.id) ?? [],
      };
    })
    .sort((a, b) => b.criado.localeCompare(a.criado));
}

/** Libera (ativo=true) ou revoga (ativo=false) o Passe à mão */
export async function definirPasseManual(userId: string, ativo: boolean, observacao: string | null, admin: string) {
  const sb = db();
  const agora = new Date().toISOString();
  const obs = [observacao?.trim(), `por ${admin} em ${agora.slice(0, 10)}`].filter(Boolean).join(" · ").slice(0, 500);
  if (ativo) {
    const { error } = await sb.from("passes").upsert({
      user_id: userId,
      status: "ativo",
      origem: "manual",
      pagamento_id: `manual-${Date.now()}`,
      valor: 0,
      metodo: "manual",
      pago_em: agora,
      atualizado_em: agora,
      observacao: obs,
    });
    if (error) throw error;
  } else {
    const { error } = await sb.from("passes").update({ status: "revogado", atualizado_em: agora, observacao: obs }).eq("user_id", userId);
    if (error) throw error;
  }
}
