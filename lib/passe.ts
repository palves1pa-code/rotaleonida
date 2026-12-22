"use client";
// Passe Leonida (monetização).
// - Bloqueio valendo para todos (desde 2026-12-03). Para desligar: NEXT_PUBLIC_PASSE_ATIVO=0 na Vercel.
// - Prévia: abrir o site com ?previa=vip liga o bloqueio só nesta aba (sessionStorage); ?previa=off desliga.
// - Quem tem o Passe (tabela passes no Supabase, conferida no login) nunca é bloqueado.
import { useSyncExternalStore } from "react";
import { evento } from "./eventos";

const CHAVE = "rotaleonida:previa-vip";
const CHAVE_PASSE = "rotaleonida:passe";
export const PINOS_GRATIS = 3;
export const PASSE_ATIVO = process.env.NEXT_PUBLIC_PASSE_ATIVO !== "0";
/** Passe liberado de graça para todo mundo (campanha temporária). Para encerrar: NEXT_PUBLIC_PASSE_LIBERADO=0 na Vercel. */
export const PASSE_LIBERADO = (process.env.NEXT_PUBLIC_PASSE_LIBERADO ?? "1") === "1";
/** Fim da liberação geral: 15/12/2026 às 23:59 (Brasília). Contas criadas até aqui já aproveitaram o Passe grátis e não ganham o teste de 24h. */
export const FIM_LIBERADO = Date.parse("2026-12-15T23:59:59-03:00");
/** Liberação geral valendo agora */
export function liberadoAgora(agora = Date.now()) {
  return PASSE_LIBERADO && agora <= FIM_LIBERADO;
}

export type MotivoPasse = "rota" | "pinos" | "offline" | "atalho" | "progresso" | "favoritos" | "ranking" | "lendarias" | "completo" | "plano" | "teste" | "liberado" | "scoop" | "valor" | "garagem" | "comparar" | "menu" | "codigo";

let motivoAberto: MotivoPasse | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
};

export function lerPrevia() {
  try {
    const q = new URLSearchParams(window.location.search).get("previa");
    if (q === "vip") sessionStorage.setItem(CHAVE, "1");
    if (q === "off") sessionStorage.removeItem(CHAVE);
    return sessionStorage.getItem(CHAVE) === "1";
  } catch {
    return false;
  }
}

function temPasseComprado() {
  try {
    return localStorage.getItem(CHAVE_PASSE) === "1";
  } catch {
    return false;
  }
}
/** Passe próprio: comprado ou em teste (não conta a liberação geral) */
function temPasseProprio() {
  return temPasseComprado() || testeAte() > Date.now();
}
function temPasse() {
  return liberadoAgora() || temPasseProprio();
}

// ---- teste grátis de 24 horas (uma vez por conta; o início fica no Supabase, tabela testes_passe) ----
export const TESTE_MS = 24 * 60 * 60 * 1000;
const CHAVE_TESTE = "rotaleonida:teste-passe";
/** Quando o teste acaba (ms); 0 = nunca começou neste aparelho/conta */
function testeAte(): number {
  try {
    return Number(localStorage.getItem(CHAVE_TESTE)) || 0;
  } catch {
    return 0;
  }
}
let relogioTeste: ReturnType<typeof setTimeout> | null = null;
function agendarFimDoTeste() {
  if (typeof window === "undefined") return;
  if (relogioTeste) clearTimeout(relogioTeste);
  const resta = testeAte() - Date.now();
  if (resta <= 0) return;
  relogioTeste = setTimeout(() => {
    avisar();
    if (!temPasseComprado() && !liberadoAgora()) passe.abrir("teste");
  }, Math.min(resta + 500, 2 ** 31 - 1));
}
/** Gravado pelo login (lib/nuvem.ts): início do teste desta conta, ou null se nunca testou */
export function definirTeste(inicio: number | null) {
  try {
    if (inicio) localStorage.setItem(CHAVE_TESTE, String(inicio + TESTE_MS));
    else localStorage.removeItem(CHAVE_TESTE);
  } catch {}
  agendarFimDoTeste();
  avisar();
}
/** Fim do teste (ms) ou 0. Usar com um relógio próprio para mostrar o tempo que falta. */
export const useTesteAte = () => useSyncExternalStore(assinar, testeAte, () => 0);
export const useTemPasseComprado = () => useSyncExternalStore(assinar, temPasseComprado, () => false);
if (typeof window !== "undefined") agendarFimDoTeste();

// No fim da liberação geral, a tela se atualiza sozinha (volta o bloqueio para quem não comprou)
if (typeof window !== "undefined" && liberadoAgora()) {
  const resta = FIM_LIBERADO - Date.now() + 1000;
  if (resta < 2 ** 31 - 1) setTimeout(avisar, resta);
}

/** Gravado pelo login (lib/nuvem.ts) depois de conferir a tabela passes */
export function definirPasse(tem: boolean) {
  try {
    if (tem) localStorage.setItem(CHAVE_PASSE, "1");
    else localStorage.removeItem(CHAVE_PASSE);
  } catch {}
  avisar();
}

function lerBloqueado() {
  return (PASSE_ATIVO || lerPrevia()) && !temPasse();
}

// ---- conta grátis (login) ----
// Marcar achados, missões e favoritos pede só uma conta grátis (salva na nuvem). Rotas seguem no Passe.
const CHAVE_LOGADO = "rotaleonida:logado";
const LOGIN_LIGADO = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
export type MotivoConta = "progresso" | "favoritos" | "entrada" | "saida";
let contaPedida: MotivoConta | null = null;
function estaLogado() {
  try {
    return localStorage.getItem(CHAVE_LOGADO) === "1";
  } catch {
    return false;
  }
}
/** Gravado pelo login (lib/nuvem.ts) */
export function definirLogado(v: boolean) {
  try {
    if (v) localStorage.setItem(CHAVE_LOGADO, "1");
    else localStorage.removeItem(CHAVE_LOGADO);
  } catch {}
  avisar();
}
export const useLogado = () => useSyncExternalStore(assinar, estaLogado, () => false);
export const useContaPedida = () => useSyncExternalStore(assinar, () => contaPedida, () => null);
export const conta = {
  /** Sem login, abre o convite para criar conta. Devolve true se barrou. */
  exigir(m: MotivoConta) {
    // Na liberação geral a conta grátis continua pedida: é ela que guarda o progresso na nuvem.
    if (typeof window === "undefined" || !LOGIN_LIGADO || estaLogado() || temPasseProprio()) return false;
    conta.pedir(m);
    return true;
  },
  pedir(m: MotivoConta) {
    evento("conta_convite_aberto", { motivo: m });
    contaPedida = m;
    avisar();
  },
  fechar() {
    contaPedida = null;
    avisar();
  },
  loginLigado: LOGIN_LIGADO,
};

/** true quando o visitante NÃO tem o passe e o bloqueio (ou a prévia) está ligado */
export function useBloqueado() {
  return useSyncExternalStore(assinar, lerBloqueado, () => false);
}
export function useTemPasse() {
  return useSyncExternalStore(assinar, temPasse, () => false);
}
export function usePrevia() {
  return useSyncExternalStore(assinar, lerPrevia, () => false);
}

export const passe = {
  /** Na prévia, bloqueia e abre a tela do Passe. Devolve true se bloqueou. */
  barrar(m: MotivoPasse) {
    if (typeof window === "undefined" || !lerBloqueado()) return false;
    passe.abrir(m);
    return true;
  },
  abrir(m: MotivoPasse) {
    // Na liberação geral não existe tela de compra: mostra o aviso de Passe liberado.
    if (liberadoAgora() && m !== "liberado") m = "liberado";
    evento("passe_tela_aberta", { motivo: m });
    motivoAberto = m;
    avisar();
  },
  fechar() {
    motivoAberto = null;
    avisar();
  },
  sairDaPrevia() {
    try {
      sessionStorage.removeItem(CHAVE);
    } catch {}
    motivoAberto = null;
    const u = new URL(window.location.href);
    u.searchParams.delete("previa");
    window.location.href = u.toString();
  },
};

/** Motivo da tela do Passe aberta agora (para registrar de onde veio o clique) */
export function motivoPasseAtual() {
  return motivoAberto;
}

export function useMotivoPasse() {
  return useSyncExternalStore(assinar, () => motivoAberto, () => null);
}
