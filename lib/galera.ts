"use client";
// Looks da galera: print do jogo + peças do catálogo, enviados por quem está logado e publicados depois da
// aprovação de um admin. Tudo direto do navegador: dados no Supabase (com RLS, ver
// supabase/migrations/0015_looks_galera.sql) e o print no R2, por uma URL assinada pela função assinar-foto.
// Nada disso passa pelas funções da Vercel.
import { clienteSupabase } from "./nuvem";
import { midia } from "./site";

export type StatusLook = "pendente" | "aprovado" | "recusado";
export interface LookGalera {
  id: string;
  user_id: string;
  titulo: string;
  quem: "J" | "L";
  pecas: string[];
  foto: string;
  status: StatusLook;
  motivo: string | null;
  criado_em: string;
  usuario: string | null;
}
type Linha = Omit<LookGalera, "usuario"> & { perfis: { usuario: string } | null };

const CAMPOS = "id,user_id,titulo,quem,pecas,foto,status,motivo,criado_em,perfis(usuario)";
const sb = () => {
  const c = clienteSupabase();
  if (!c) throw new Error("login indisponível");
  return c;
};
const plano = (l: Linha): LookGalera => ({ ...l, usuario: l.perfis?.usuario ?? null });

export const urlFotoLook = (l: Pick<LookGalera, "foto">) => midia(`/${l.foto}`);
export const USUARIO_VALIDO = /^[a-z0-9_.]{3,20}$/;

export async function meuPerfil(uid: string) {
  const { data } = await sb().from("perfis").select("usuario,bloqueado").eq("user_id", uid).maybeSingle();
  return data as { usuario: string; bloqueado: boolean } | null;
}

export async function criarPerfil(uid: string, usuario: string): Promise<"ok" | "usado" | "erro"> {
  const { error } = await sb().from("perfis").insert({ user_id: uid, usuario });
  if (!error) return "ok";
  return error.code === "23505" ? "usado" : "erro";
}

export async function looksAprovados(pagina: number, porPagina = 24): Promise<LookGalera[]> {
  const { data, error } = await sb()
    .from("looks_galera")
    .select(CAMPOS)
    .eq("status", "aprovado")
    .order("criado_em", { ascending: false })
    .range(pagina * porPagina, pagina * porPagina + porPagina - 1);
  if (error) throw error;
  return (data as unknown as Linha[]).map(plano);
}

export async function meusLooks(uid: string): Promise<LookGalera[]> {
  const { data, error } = await sb().from("looks_galera").select(CAMPOS).eq("user_id", uid).order("criado_em", { ascending: false }).limit(50);
  if (error) throw error;
  return (data as unknown as Linha[]).map(plano);
}

export async function looksPorStatus(status: StatusLook): Promise<LookGalera[]> {
  const { data, error } = await sb().from("looks_galera").select(CAMPOS).eq("status", status).order("criado_em", { ascending: status !== "pendente" }).limit(100);
  if (error) throw error;
  return (data as unknown as Linha[]).map(plano);
}

/** Reduz o print para no máximo 1600 px de largura em webp (ou jpeg, se o navegador não gerar webp) */
export async function comprimir(arquivo: File): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo);
  const escala = Math.min(1, 1600 / bmp.width, 1600 / bmp.height);
  const w = Math.round(bmp.width * escala), h = Math.round(bmp.height * escala);
  const tela = document.createElement("canvas");
  tela.width = w;
  tela.height = h;
  tela.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const gerar = (tipo: string, q: number) => new Promise<Blob | null>((ok) => tela.toBlob(ok, tipo, q));
  let b = await gerar("image/webp", 0.8);
  if (!b || b.type !== "image/webp") b = await gerar("image/jpeg", 0.82);
  if (!b) throw new Error("não deu para ler a imagem");
  if (b.size > 900_000) b = (await gerar(b.type, 0.6)) ?? b;
  return b;
}

export async function chamarFuncao(corpo: object) {
  const { data, error } = await sb().functions.invoke("assinar-foto", { body: corpo });
  if (error) {
    const st = (error as { context?: Response }).context?.status;
    const e = new Error(st === 503 ? "configurando" : st === 429 ? "limite" : st === 403 ? "bloqueado" : "erro");
    throw e;
  }
  return data as { url: string; chave: string; headers: Record<string, string> } & { ok?: boolean };
}

export async function enviarLook(uid: string, foto: Blob, dados: { titulo: string; quem: "J" | "L"; pecas: string[] }) {
  const assinada = await chamarFuncao({ acao: "enviar", tamanho: foto.size, tipo: foto.type });
  const r = await fetch(assinada.url, { method: "PUT", headers: assinada.headers, body: foto });
  if (!r.ok) throw new Error("erro");
  const { error } = await sb().from("looks_galera").insert({ user_id: uid, foto: assinada.chave, ...dados });
  if (error) {
    await chamarFuncao({ acao: "apagar", chave: assinada.chave }).catch(() => {});
    throw new Error(error.message.includes("row-level") ? "limite" : "erro");
  }
}

export async function apagarLook(l: LookGalera) {
  const { error } = await sb().from("looks_galera").delete().eq("id", l.id);
  if (error) throw error;
  await chamarFuncao({ acao: "apagar", chave: l.foto }).catch(() => {});
}

export async function moderarLook(l: LookGalera, status: "aprovado" | "recusado", motivo: string | null) {
  const { error } = await sb().from("looks_galera").update({ status, motivo, moderado_em: new Date().toISOString() }).eq("id", l.id);
  if (error) throw error;
  // Recusado: o print sai do ar na hora (o registro fica para o autor ver o motivo)
  if (status === "recusado") await chamarFuncao({ acao: "apagar", chave: l.foto }).catch(() => {});
}

export async function bloquearUsuario(uid: string, bloqueado: boolean) {
  const { error } = await sb().from("perfis").update({ bloqueado }).eq("user_id", uid);
  if (error) throw error;
}
