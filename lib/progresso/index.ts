"use client";
import { useSyncExternalStore } from "react";
import { LocalStorageProgresso } from "./local";
import type { ProgressoStore } from "./tipos";

export type { ProgressoStore };

// Ponto único de troca de implementação (Fase 2: Supabase quando houver sessão).
export const progresso: ProgressoStore = new LocalStorageProgresso();

const VAZIO: ReadonlySet<string> = new Set();

/** Locais favoritados (mesma interface; na Fase 2 também vão para a nuvem) */
export const favoritos: ProgressoStore = new LocalStorageProgresso("rotaleonida:favoritos:v1");

function useConjunto(store: ProgressoStore) {
  return useSyncExternalStore(
    (fn) => store.assinar(fn),
    () => store.ler(),
    () => VAZIO,
  );
}
export const useAchados = () => useConjunto(progresso);
export const useFavoritos = () => useConjunto(favoritos);
