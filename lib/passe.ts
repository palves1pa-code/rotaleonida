"use client";
// Passe Leonida (monetização). Por enquanto só existe a PRÉVIA do bloqueio:
// abrir o site com ?previa=vip liga o modo bloqueado nesta aba do navegador (sessionStorage).
// Fora da prévia, tudo continua liberado para todo mundo.
import { useSyncExternalStore } from "react";
import { evento } from "./eventos";

const CHAVE = "rotaleonida:previa-vip";
export const PINOS_GRATIS = 3;

export type MotivoPasse = "rota" | "pinos" | "offline" | "atalho" | "progresso" | "favoritos" | "ranking" | "lendarias";

let motivoAberto: MotivoPasse | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
};

function lerPrevia() {
  try {
    const q = new URLSearchParams(window.location.search).get("previa");
    if (q === "vip") sessionStorage.setItem(CHAVE, "1");
    if (q === "off") sessionStorage.removeItem(CHAVE);
    return sessionStorage.getItem(CHAVE) === "1";
  } catch {
    return false;
  }
}

/** true quando o visitante NÃO tem o passe e a prévia está ligada */
export function useBloqueado() {
  return useSyncExternalStore(assinar, lerPrevia, () => false);
}

export const passe = {
  /** Na prévia, bloqueia e abre a tela do Passe. Devolve true se bloqueou. */
  barrar(m: MotivoPasse) {
    if (typeof window === "undefined" || !lerPrevia()) return false;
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
