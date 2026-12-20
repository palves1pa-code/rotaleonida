"use client";
// Flagra: a rede de prints do jogo da Rota Leonida. Mesmo @usuario dos Looks da galera.
// Tudo direto do navegador: dados no Supabase com RLS (supabase/migrations/0016_flagra.sql) e fotos no R2,
// por URL assinada pela função assinar-foto (destino "flagra"). Nada passa pelas funções da Vercel.
import { clienteSupabase } from "./nuvem";
import { midia } from "./site";
import { chamarFuncao } from "./galera";

export type StatusPost = "pendente" | "aprovado" | "recusado";
export interface Post {
  id: string;
  user_id: string;
  foto: string;
  legenda: string | null;
  status: StatusPost;
  motivo: string | null;
  curtidas: number;
  comentarios: number;
  criado_em: string;
  usuario: string | null;
}
export interface Comentario {
  id: string;
  post_id: string;
  user_id: string;
  texto: string;
  criado_em: string;
  usuario: string | null;
}
export interface Perfil {
  user_id: string;
  usuario: string;
  bio: string | null;
  bloqueado: boolean;
  criado_em: string;
}
export interface Notificacao {
  tipo: "curtida" | "comentario" | "seguidor" | "aprovado" | "recusado";
  usuario: string | null;
  post_id: string | null;
  texto: string | null;
  criado_em: string;
}

type ComPerfil<T> = T & { perfis: { usuario: string } | null };
const plano = <T extends object>(l: ComPerfil<T>) => {
  const { perfis, ...resto } = l;
  return { ...resto, usuario: perfis?.usuario ?? null } as T & { usuario: string | null };
};
const CAMPOS = "id,user_id,foto,legenda,status,motivo,curtidas,comentarios,criado_em,perfis!posts_user_id_fkey(usuario)";
export const POR_PAGINA = 12;

const sb = () => {
  const c = clienteSupabase();
  if (!c) throw new Error("login indisponível");
  return c;
};

export const urlFotoPost = (p: Pick<Post, "foto">) => midia(`/${p.foto}`);
export const linkPerfil = (usuario: string) => `/flagra/perfil?u=${encodeURIComponent(usuario)}`;
export const linkPost = (id: string) => `/flagra/post?id=${encodeURIComponent(id)}`;

// ---------- leitura ----------
/** Feed: posts aprovados, mais novos primeiro. Com `de`, só desses perfis (aba Seguindo). */
export async function feed(pagina: number, de?: string[]): Promise<Post[]> {
  if (de && de.length === 0) return [];
  let q = sb().from("posts").select(CAMPOS).eq("status", "aprovado");
  if (de) q = q.in("user_id", de.slice(0, 500));
  const { data, error } = await q.order("criado_em", { ascending: false }).range(pagina * POR_PAGINA, pagina * POR_PAGINA + POR_PAGINA - 1);
  if (error) throw error;
  return (data as unknown as ComPerfil<Omit<Post, "usuario">>[]).map(plano);
}

export async function umPost(id: string): Promise<Post | null> {
  const { data, error } = await sb().from("posts").select(CAMPOS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? plano(data as unknown as ComPerfil<Omit<Post, "usuario">>) : null;
}

/** Posts de um perfil. A RLS já esconde pendentes e recusados de quem não é o dono. */
export async function postsDe(uid: string): Promise<Post[]> {
  const { data, error } = await sb().from("posts").select(CAMPOS).eq("user_id", uid).order("criado_em", { ascending: false }).limit(90);
  if (error) throw error;
  return (data as unknown as ComPerfil<Omit<Post, "usuario">>[]).map(plano);
}

export async function perfilPorUsuario(usuario: string): Promise<Perfil | null> {
  const { data } = await sb().from("perfis").select("user_id,usuario,bio,bloqueado,criado_em").eq("usuario", usuario.toLowerCase()).maybeSingle();
  return (data as Perfil | null) ?? null;
}
export async function perfilPorId(uid: string): Promise<Perfil | null> {
  const { data } = await sb().from("perfis").select("user_id,usuario,bio,bloqueado,criado_em").eq("user_id", uid).maybeSingle();
  return (data as Perfil | null) ?? null;
}

async function contar(tabela: string, coluna: string, valor: string, extra?: [string, string]) {
  let q = sb().from(tabela).select("*", { count: "exact", head: true }).eq(coluna, valor);
  if (extra) q = q.eq(extra[0], extra[1]);
  const { count } = await q;
  return count ?? 0;
}
export async function numerosDoPerfil(uid: string) {
  const [posts, seguidores, seguindo] = await Promise.all([
    contar("posts", "user_id", uid, ["status", "aprovado"]),
    contar("seguidores", "seguido", uid),
    contar("seguidores", "seguidor", uid),
  ]);
  return { posts, seguidores, seguindo };
}

/** Lista de @ de quem segue / é seguido (para a janelinha de seguidores) */
export async function listaSeguidores(uid: string, modo: "seguidores" | "seguindo"): Promise<string[]> {
  const [filtro, outro] = modo === "seguidores" ? ["seguido", "seguidor"] : ["seguidor", "seguido"];
  const { data } = await sb().from("seguidores").select(`${outro}`).eq(filtro, uid).order("criado_em", { ascending: false }).limit(200);
  const ids = ((data ?? []) as unknown as Record<string, string>[]).map((r) => r[outro]);
  if (!ids.length) return [];
  const { data: p } = await sb().from("perfis").select("usuario").in("user_id", ids);
  return ((p ?? []) as { usuario: string }[]).map((x) => x.usuario);
}

export async function quemEuSigo(meu: string): Promise<string[]> {
  const { data } = await sb().from("seguidores").select("seguido").eq("seguidor", meu).limit(1000);
  return ((data ?? []) as { seguido: string }[]).map((r) => r.seguido);
}

export async function minhasCurtidas(meu: string, ids: string[]): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const { data } = await sb().from("curtidas").select("post_id").eq("user_id", meu).in("post_id", ids);
  return new Set(((data ?? []) as { post_id: string }[]).map((r) => r.post_id));
}

export async function comentariosDe(postId: string): Promise<Comentario[]> {
  const { data, error } = await sb()
    .from("comentarios")
    .select("id,post_id,user_id,texto,criado_em,perfis(usuario)")
    .eq("post_id", postId)
    .order("criado_em", { ascending: true })
    .limit(200);
  if (error) throw error;
  return (data as unknown as ComPerfil<Omit<Comentario, "usuario">>[]).map(plano);
}

export async function notificacoes(): Promise<Notificacao[]> {
  const { data, error } = await sb().rpc("minhas_notificacoes", { limite: 40 });
  if (error) throw error;
  return (data ?? []) as Notificacao[];
}

// ---------- escrita ----------
const erroAmigavel = (m: string) => (m.includes("row-level") ? "limite" : "erro");

export async function seguir(meu: string, alvo: string) {
  const { error } = await sb().from("seguidores").insert({ seguidor: meu, seguido: alvo });
  if (error && error.code !== "23505") throw new Error(erroAmigavel(error.message));
}
export async function deixarDeSeguir(meu: string, alvo: string) {
  const { error } = await sb().from("seguidores").delete().eq("seguidor", meu).eq("seguido", alvo);
  if (error) throw error;
}

export async function curtir(meu: string, postId: string) {
  const { error } = await sb().from("curtidas").insert({ user_id: meu, post_id: postId });
  if (error && error.code !== "23505") throw new Error(erroAmigavel(error.message));
}
export async function descurtir(meu: string, postId: string) {
  const { error } = await sb().from("curtidas").delete().eq("user_id", meu).eq("post_id", postId);
  if (error) throw error;
}

export async function comentar(meu: string, postId: string, texto: string) {
  const { error } = await sb().from("comentarios").insert({ user_id: meu, post_id: postId, texto: texto.trim().slice(0, 300) });
  if (error) throw new Error(erroAmigavel(error.message));
}
export async function apagarComentario(id: string) {
  const { error } = await sb().from("comentarios").delete().eq("id", id);
  if (error) throw error;
}

export async function denunciar(meu: string, tipo: "post" | "comentario" | "perfil", alvo: string, motivo: string) {
  const { error } = await sb().from("denuncias").insert({ user_id: meu, tipo, alvo, motivo: motivo.trim().slice(0, 300) || null });
  if (error && error.code !== "23505") throw error;
}

export async function salvarBio(meu: string, bio: string) {
  const { error } = await sb().from("perfis").update({ bio: bio.trim().slice(0, 160) || null }).eq("user_id", meu);
  if (error) throw error;
}

export async function publicarPost(meu: string, foto: Blob, legenda: string) {
  const assinada = await chamarFuncao({ acao: "enviar", destino: "flagra", tamanho: foto.size, tipo: foto.type });
  const r = await fetch(assinada.url, { method: "PUT", headers: assinada.headers, body: foto });
  if (!r.ok) throw new Error("erro");
  const { error } = await sb().from("posts").insert({ user_id: meu, foto: assinada.chave, legenda: legenda.trim().slice(0, 500) || null });
  if (error) {
    await chamarFuncao({ acao: "apagar", chave: assinada.chave }).catch(() => {});
    throw new Error(erroAmigavel(error.message));
  }
}

export async function apagarPost(p: Pick<Post, "id" | "foto">) {
  const { error } = await sb().from("posts").delete().eq("id", p.id);
  if (error) throw error;
  await chamarFuncao({ acao: "apagar", chave: p.foto }).catch(() => {});
}

// ---------- admin ----------
export async function postsPorStatus(status: StatusPost): Promise<Post[]> {
  const { data, error } = await sb().from("posts").select(CAMPOS).eq("status", status).order("criado_em", { ascending: status !== "pendente" }).limit(100);
  if (error) throw error;
  return (data as unknown as ComPerfil<Omit<Post, "usuario">>[]).map(plano);
}

export async function moderarPost(p: Pick<Post, "id" | "foto">, status: "aprovado" | "recusado", motivo: string | null) {
  const { error } = await sb().from("posts").update({ status, motivo, moderado_em: new Date().toISOString() }).eq("id", p.id);
  if (error) throw error;
  if (status === "recusado") await chamarFuncao({ acao: "apagar", chave: p.foto }).catch(() => {});
}

export interface Denuncia {
  id: string;
  tipo: "post" | "comentario" | "perfil";
  alvo: string;
  motivo: string | null;
  criado_em: string;
  /** o que foi denunciado, já carregado para o admin decidir */
  post?: Post | null;
  comentario?: Comentario | null;
  perfil?: Perfil | null;
}
export async function listarDenuncias(): Promise<Denuncia[]> {
  const { data, error } = await sb().from("denuncias").select("id,tipo,alvo,motivo,criado_em").order("criado_em", { ascending: true }).limit(100);
  if (error) throw error;
  const lista = (data ?? []) as Denuncia[];
  return Promise.all(
    lista.map(async (d) => {
      if (d.tipo === "post") return { ...d, post: await umPost(d.alvo).catch(() => null) };
      if (d.tipo === "perfil") return { ...d, perfil: await perfilPorId(d.alvo).catch(() => null) };
      const { data: c } = await sb().from("comentarios").select("id,post_id,user_id,texto,criado_em,perfis(usuario)").eq("id", d.alvo).maybeSingle();
      return { ...d, comentario: c ? plano(c as unknown as ComPerfil<Omit<Comentario, "usuario">>) : null };
    }),
  );
}
/** Apaga todas as denúncias sobre o mesmo alvo */
export async function resolverDenuncias(tipo: Denuncia["tipo"], alvo: string) {
  const { error } = await sb().from("denuncias").delete().eq("tipo", tipo).eq("alvo", alvo);
  if (error) throw error;
}

// ---------- utilidades ----------
export function tempoRelativo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "agora";
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 86400) return `${Math.floor(s / 3600)} h`;
  if (s < 604800) return `${Math.floor(s / 86400)} d`;
  return new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
}

const CHAVE_VISTO = "rotaleonida:flagra:notif-visto";
export function notificacoesVistasEm(): number {
  try {
    return Number(localStorage.getItem(CHAVE_VISTO) ?? 0) || 0;
  } catch {
    return 0;
  }
}
export function marcarNotificacoesVistas() {
  try {
    localStorage.setItem(CHAVE_VISTO, String(Date.now()));
  } catch {}
}
