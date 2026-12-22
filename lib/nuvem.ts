"use client";
// Login (Google via Supabase Auth) e progresso na nuvem.
//
// Uma linha por usuário em public.dados_usuario (ver supabase/migrations). O aparelho
// continua sendo a fonte para a tela (localStorage); a nuvem é o espelho:
//  - 1º login num aparelho: soma o que havia no aparelho com o que está na nuvem
//  - depois: ao abrir, baixa da nuvem; cada mudança local é enviada (com pequeno atraso)
// Sem as variáveis NEXT_PUBLIC_SUPABASE_*, o login some e o site segue só local.
import { assinarQuando, lerQuando, quando, type Quando } from "./progresso/quando";
import { assinarNotas, lerNotas, notas as notasStore, type Notas } from "./notas";
import { assinarMeta, lerMeta, meta as metaStore, type Meta } from "./meta";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { capituloSalvo, definirCapitulo } from "./missoes-cliente";
import { evento } from "./eventos";
import { assinarPinos, lerPinos, pinos, type Pino } from "./pinos";
import { favoritos, minhaRota, progresso } from "./progresso";
import { definirLogado, definirPasse, definirTeste, motivoPasseAtual, passe, FIM_LIBERADO, TESTE_MS } from "./passe";
import type { Regiao } from "./passe-preco";

const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Aceita o nome criado pela integração Supabase ↔ Vercel (ANON_KEY)
const CHAVE_PUBLICA = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const CHAVE_ARSENAL = "rotaleonida:arsenal:v1";

let cliente: SupabaseClient | null = null;
function supabase() {
  if (!URL_SUPABASE || !CHAVE_PUBLICA || typeof window === "undefined") return null;
  cliente ??= createClient(URL_SUPABASE, CHAVE_PUBLICA, {
    auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true, autoRefreshToken: true },
  });
  return cliente;
}
export const loginDisponivel = () => Boolean(URL_SUPABASE && CHAVE_PUBLICA);
/** Cliente do Supabase no navegador (null sem as variáveis ou no servidor) */
export const clienteSupabase = supabase;

// ---- estado observável (para o botão de conta) ----
type Estado = { usuario: User | null; status: "desligado" | "sincronizando" | "ok" | "erro" | "local" };
let estado: Estado = { usuario: null, status: "desligado" };
const ouvintes = new Set<() => void>();
const mudar = (e: Partial<Estado>) => {
  estado = { ...estado, ...e };
  ouvintes.forEach((f) => f());
};
const INICIAL: Estado = { usuario: null, status: "desligado" };
export function useConta() {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => estado,
    () => INICIAL,
  );
}

// ---- leitura e escrita do estado local ----
type Arsenal = { id: string; [k: string]: unknown };
type Dados = { achados: string[]; favoritos: string[]; minha_rota: string[]; pinos: Pino[]; arsenais: Arsenal[]; capitulo: number | null; notas: Notas; achados_em: Quando; meta_dia: Meta };

function lerArsenais(): Arsenal[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_ARSENAL) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function coletarLocal(): Dados {
  return {
    achados: [...progresso.ler()],
    favoritos: [...favoritos.ler()],
    minha_rota: [...minhaRota.ler()],
    pinos: lerPinos(),
    arsenais: lerArsenais(),
    capitulo: capituloSalvo(),
    notas: lerNotas(),
    achados_em: lerQuando(),
    meta_dia: lerMeta(),
  };
}

let aplicando = false;
function aplicarLocal(d: Dados) {
  aplicando = true;
  try {
    progresso.substituir(d.achados ?? []);
    favoritos.substituir(d.favoritos ?? []);
    minhaRota.substituir(d.minha_rota ?? []);
    pinos.substituir(d.pinos ?? []);
    notasStore.substituir(d.notas ?? {});
    quando.substituir(d.achados_em ?? {});
    metaStore.substituir(d.meta_dia ?? {});
    if ((d.arsenais ?? []).length) {
      localStorage.setItem(CHAVE_ARSENAL, JSON.stringify(d.arsenais));
      window.dispatchEvent(new Event("rl:arsenal-da-nuvem"));
    }
    if (d.capitulo !== null && d.capitulo !== undefined) definirCapitulo(d.capitulo);
  } finally {
    aplicando = false;
  }
}

const uniao = <T,>(a: T[], b: T[]) => [...new Set([...a, ...b])];
const unirPorId = <T extends { id: string }>(a: T[], b: T[]) => {
  const m = new Map(b.map((x) => [x.id, x]));
  for (const x of a) m.set(x.id, x); // o do aparelho vence em caso de mesmo id
  return [...m.values()];
};
function somar(local: Dados, nuvem: Dados): Dados {
  return {
    achados: uniao(local.achados, nuvem.achados),
    favoritos: uniao(local.favoritos, nuvem.favoritos),
    minha_rota: uniao(local.minha_rota ?? [], nuvem.minha_rota ?? []),
    pinos: unirPorId(local.pinos, nuvem.pinos),
    arsenais: unirPorId(local.arsenais, nuvem.arsenais),
    notas: { ...(nuvem.notas ?? {}), ...(local.notas ?? {}) }, // o do aparelho vence
    achados_em: { ...(nuvem.achados_em ?? {}), ...(local.achados_em ?? {}) },
    // a meta do aparelho vence, a não ser que ele esteja sem nenhuma
    meta_dia: (local.meta_dia?.itens?.length ? local.meta_dia : nuvem.meta_dia) ?? { dia: "", itens: [] },
    capitulo: Math.max(local.capitulo ?? -1, nuvem.capitulo ?? -1) >= 0 ? Math.max(local.capitulo ?? -1, nuvem.capitulo ?? -1) : null,
  };
}

// ---- nuvem ----
async function baixar(sb: SupabaseClient, uid: string): Promise<Dados | null> {
  const { data, error } = await sb.from("dados_usuario").select("*").eq("user_id", uid).maybeSingle();
  if (error) throw error;
  return data
    ? { achados: data.achados, favoritos: data.favoritos, minha_rota: data.minha_rota ?? [], pinos: data.pinos, arsenais: data.arsenais, capitulo: data.capitulo, notas: data.notas ?? {}, achados_em: data.achados_em ?? {}, meta_dia: data.meta_dia ?? { dia: "", itens: [] } }
    : null;
}
async function enviar(sb: SupabaseClient, uid: string, d: Dados) {
  const { error } = await sb
    .from("dados_usuario")
    .upsert({ user_id: uid, ...d, atualizado_em: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) throw error;
}

let timer: ReturnType<typeof setTimeout> | null = null;
function agendarEnvio() {
  const sb = supabase();
  const uid = estado.usuario?.id;
  if (!sb || !uid || aplicando) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      mudar({ status: "sincronizando" });
      await enviar(sb, uid, coletarLocal());
      mudar({ status: "ok" });
    } catch {
      mudar({ status: "erro" });
    }
  }, 1500);
}

let iniciado = false;
let desassinar: (() => void)[] = [];
async function conferirPasse(sb: SupabaseClient, uid: string) {
  const { data, error } = await sb.from("passes").select("status").eq("user_id", uid).maybeSingle();
  if (!error) definirPasse(data?.status === "ativo");
  return !error && data?.status === "ativo";
}

async function conferirTeste(sb: SupabaseClient, uid: string, criadoEm?: string) {
  const { data, error } = await sb.from("testes_passe").select("inicio").eq("user_id", uid).maybeSingle();
  if (error) return;
  if (data?.inicio) definirTeste(Date.parse(data.inicio));
  // Conta criada durante o Passe liberado: já aproveitou, conta como teste usado (acaba junto com a liberação)
  else if (criadoEm && Date.parse(criadoEm) <= FIM_LIBERADO) definirTeste(FIM_LIBERADO - TESTE_MS);
  else definirTeste(null);
}

/** Começa o teste grátis de 24 horas desta conta. Sem login, abre o login e começa na volta. */
export async function testarPasse(): Promise<"ok" | "login" | "usado" | "erro"> {
  const sb = supabase();
  if (!sb) return "erro";
  if (!estado.usuario) {
    try {
      sessionStorage.setItem(CHAVE_TESTE_PEDIDO, "1");
    } catch {}
    evento("teste_passe_login");
    await entrarComGoogle();
    return "login";
  }
  const { data, error } = await sb.rpc("iniciar_teste_passe");
  if (error?.message?.includes("teste_indisponivel")) {
    definirTeste(FIM_LIBERADO - TESTE_MS);
    return "usado";
  }
  if (error || !data) return "erro";
  const inicio = Date.parse(data as string);
  definirTeste(inicio);
  if (Date.now() - inicio > 60_000) return "usado";
  evento("teste_passe_iniciado");
  return "ok";
}
const CHAVE_TESTE_PEDIDO = "rotaleonida:teste-pedido";

/** Passe liberado com a conta aberta: começa a salvar o progresso na nuvem na hora */
function passeAtivado() {
  definirPasse(true);
  const sb = supabase();
  if (sb && estado.usuario && estado.status === "local") aoEntrar(sb, estado.usuario);
}

async function aoEntrar(sb: SupabaseClient, usuario: User) {
  mudar({ usuario, status: "sincronizando" });
  definirLogado(true);
  const tem = await conferirPasse(sb, usuario.id).catch(() => false);
  // Voltou do login pelo botão "Liberar meu Passe": segue direto para o pagamento
  let queriaComprar = false;
  let regiaoPedida: Regiao | undefined;
  try {
    const v = sessionStorage.getItem(CHAVE_COMPRA);
    queriaComprar = Boolean(v);
    regiaoPedida = v === "br" || v === "int" ? v : undefined;
    sessionStorage.removeItem(CHAVE_COMPRA);
  } catch {}
  if (queriaComprar && !tem) comprarPasse(regiaoPedida, true);
  // Voltou do login pelo botão "Testar grátis por 24 horas": começa o teste
  let queriaTestar = false;
  try {
    queriaTestar = sessionStorage.getItem(CHAVE_TESTE_PEDIDO) === "1";
    sessionStorage.removeItem(CHAVE_TESTE_PEDIDO);
  } catch {}
  if (!tem) {
    if (queriaTestar) testarPasse().catch(() => {});
    else conferirTeste(sb, usuario.id, usuario.created_at).catch(() => {});
  }
  const chaveAparelho = `rotaleonida:sincronizado:${usuario.id}`;
  try {
    const nuvem = await baixar(sb, usuario.id);
    if (!localStorage.getItem(chaveAparelho)) {
      // 1º login neste aparelho: não perde nada do que já estava salvo aqui
      const juntos = nuvem ? somar(coletarLocal(), nuvem) : coletarLocal();
      aplicarLocal(juntos);
      await enviar(sb, usuario.id, juntos);
      localStorage.setItem(chaveAparelho, "1");
    } else if (nuvem) {
      aplicarLocal(nuvem);
    }
    mudar({ status: "ok" });
  } catch {
    mudar({ status: "erro" });
  }
  desassinar.forEach((f) => f());
  const aoMudarJanela = () => agendarEnvio();
  window.addEventListener("rl:dados-mudaram", aoMudarJanela);
  desassinar = [
    progresso.assinar(agendarEnvio),
    favoritos.assinar(agendarEnvio),
    minhaRota.assinar(agendarEnvio),
    assinarPinos(agendarEnvio),
    assinarNotas(agendarEnvio),
    assinarQuando(agendarEnvio),
    assinarMeta(agendarEnvio),
    () => window.removeEventListener("rl:dados-mudaram", aoMudarJanela),
  ];
}

/** Chamar uma vez no app: restaura a sessão e acompanha login/logout */
export function iniciarConta() {
  const sb = supabase();
  if (!sb || iniciado) return;
  iniciado = true;
  sb.auth.getSession().then(({ data }) => {
    if (data.session?.user) aoEntrar(sb, data.session.user);
    else definirLogado(false);
  });
  sb.auth.onAuthStateChange((evento, sessao) => {
    if (evento === "SIGNED_IN" && sessao?.user && sessao.user.id !== estado.usuario?.id) aoEntrar(sb, sessao.user);
    if (evento === "SIGNED_OUT") {
      desassinar.forEach((f) => f());
      desassinar = [];
      mudar({ usuario: null, status: "desligado" });
      definirPasse(false);
      definirTeste(null);
      definirLogado(false);
    }
  });
}

export async function entrarComGoogle() {
  evento("login_iniciado");
  const sb = supabase();
  if (!sb) return;
  await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}${window.location.pathname}` },
  });
}

/** Apaga o progresso salvo na nuvem (o que está no aparelho continua) e sai da conta */
export async function apagarDadosDaNuvem() {
  const sb = supabase();
  const uid = estado.usuario?.id;
  if (!sb || !uid) return;
  if (timer) clearTimeout(timer);
  desassinar.forEach((f) => f());
  desassinar = [];
  const { error } = await sb.from("dados_usuario").delete().eq("user_id", uid);
  if (error) throw error;
  localStorage.removeItem(`rotaleonida:sincronizado:${uid}`);
  await sb.auth.signOut();
}

export async function sair() {
  await supabase()?.auth.signOut();
}

// ---- Passe Leonida (Mercado Pago no Brasil, Stripe fora; ver app/api/passe) ----
const CHAVE_COMPRA = "rotaleonida:comprar-apos-login";

export async function token() {
  const { data } = (await supabase()?.auth.getSession()) ?? { data: { session: null } };
  return data.session?.access_token ?? null;
}

export type ResultadoCompra = "redirecionando" | "login" | "ja-tem" | "erro" | "indisponivel";

const CHAVE_ORIGEM_CLIQUE = "rotaleonida:origem-clique-passe";
function origemClique() {
  return { pagina: window.location.pathname.slice(0, 200) || "/", motivo: motivoPasseAtual() };
}

/** Guarda no Supabase de onde clicaram em "Liberar meu Passe" (página e motivo; sem dado pessoal) */
function registrarClique(regiao: Regiao | undefined, logado: boolean, aposLogin: boolean) {
  const sb = supabase();
  if (!sb) return;
  let o: { pagina: string; motivo: string | null } = origemClique();
  if (aposLogin) {
    try {
      const v = sessionStorage.getItem(CHAVE_ORIGEM_CLIQUE);
      if (v) o = JSON.parse(v);
      sessionStorage.removeItem(CHAVE_ORIGEM_CLIQUE);
    } catch {}
  }
  sb.from("cliques_passe")
    .insert({ pagina: o.pagina, motivo: o.motivo, regiao: regiao ?? null, logado, apos_login: aposLogin })
    .then(
      () => {},
      () => {},
    );
}

/** Botão "Liberar meu Passe": exige login (o Passe fica na conta) e manda para o checkout (Mercado Pago no Brasil, Stripe fora) */
export async function comprarPasse(regiao?: Regiao, aposLogin = false): Promise<ResultadoCompra> {
  evento("passe_compra_iniciada", regiao ? { regiao } : undefined);
  const tk = await token();
  registrarClique(regiao, Boolean(tk), aposLogin);
  if (!tk) {
    try {
      sessionStorage.setItem(CHAVE_COMPRA, regiao ?? "1");
      sessionStorage.setItem(CHAVE_ORIGEM_CLIQUE, JSON.stringify(origemClique()));
    } catch {}
    await entrarComGoogle();
    return "login";
  }
  try {
    const r = await fetch("/api/passe/checkout", {
      method: "POST",
      headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
      body: JSON.stringify({ regiao, ref: refGuardado() }),
    });
    const j = (await r.json().catch(() => ({}))) as { url?: string; jaTem?: boolean; erro?: string };
    if (j.jaTem) {
      passeAtivado();
      passe.fechar();
      return "ja-tem";
    }
    if (j.url) {
      window.location.href = j.url;
      return "redirecionando";
    }
    return r.status === 503 ? "indisponivel" : "erro";
  } catch {
    return "erro";
  }
}

/** Volta do Mercado Pago (/passe): confere o pagamento no servidor */
export async function confirmarPasse(pagamento: string | null): Promise<{ ativo: boolean; status?: string } | null> {
  const tk = await token();
  if (!tk) return null;
  try {
    const r = await fetch("/api/passe/confirmar", {
      method: "POST",
      headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pagamento }),
    });
    const j = (await r.json()) as { ativo?: boolean; status?: string };
    if (j.ativo) {
      passeAtivado();
      evento("passe_comprado");
    }
    return { ativo: Boolean(j.ativo), status: j.status };
  } catch {
    return null;
  }
}

/** "Já comprei?": entra com o Google; o login confere o Passe sozinho */
export async function jaComprei() {
  const sb = supabase();
  const uid = estado.usuario?.id;
  if (sb && uid) {
    const tem = await conferirPasse(sb, uid).catch(() => false);
    if (tem) {
      passe.fechar();
      passeAtivado();
    }
    return tem;
  }
  await entrarComGoogle();
  return false;
}

// ---- indicação: o código do link (?ref=) fica guardado por 60 dias e vai junto no checkout ----
const CHAVE_REF = "rotaleonida:ref";
export function guardarRefDaUrl() {
  try {
    const c = new URLSearchParams(window.location.search).get("ref")?.toUpperCase();
    if (c && /^[A-Z0-9]{4,12}$/.test(c)) {
      localStorage.setItem(CHAVE_REF, JSON.stringify({ c, t: Date.now() }));
      evento("indicacao_link_aberto");
    }
  } catch {}
}
function refGuardado(): string | undefined {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_REF) ?? "null") as { c: string; t: number } | null;
    return v && Date.now() - v.t < 60 * 86_400_000 ? v.c : undefined;
  } catch {
    return undefined;
  }
}
