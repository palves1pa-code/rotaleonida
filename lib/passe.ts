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

export type MotivoPasse = "rota" | "pinos" | "offline" | "atalho" | "progresso" | "favoritos" | "ranking" | "lendarias" | "completo";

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

function temPasse() {
  try {
    return localStorage.getItem(CHAVE_PASSE) === "1";
  } catch {
    return false;
  }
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

/** Progresso na nuvem é do Passe: true quando tem o Passe (ou o bloqueio está desligado) */
export const podeUsarNuvem = () => !lerBloqueado();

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

export function useMotivoPasse() {
  return useSyncExternalStore(assinar, () => motivoAberto, () => null);
}
