"use client";
import { useSyncExternalStore } from "react";
import { LocalStorageProgresso } from "./local";
import type { ProgressoStore } from "./tipos";

export type { ProgressoStore };

// Ponto único de troca de implementação (Fase 2: Supabase quando houver sessão).
export const progresso: ProgressoStore = new LocalStorageProgresso();

const VAZIO: ReadonlySet<string> = new Set();

export function useAchados() {
  return useSyncExternalStore(
    (fn) => progresso.assinar(fn),
    () => progresso.ler(),
    () => VAZIO,
  );
}
