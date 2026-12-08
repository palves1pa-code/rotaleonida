// Quando cada item foi marcado como achado ({ id: timestamp }), para o histórico "Últimos achados".
// Itens marcados antes desta função existir não têm data.
import { useSyncExternalStore } from "react";

export type Quando = Record<string, number>;
const CHAVE = "rotaleonida:achados-quando:v1";
const VAZIO: Quando = {};
let atual: Quando | null = null;
const ouvintes = new Set<() => void>();

function ler(): Quando {
  if (atual) return atual;
  if (typeof window === "undefined") return VAZIO;
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "{}");
    atual = v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    atual = {};
  }
  return atual!;
}
function gravar(novo: Quando) {
  atual = novo;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {}
  ouvintes.forEach((f) => f());
}

export const lerQuando = () => ler();
export function assinarQuando(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}
export const quando = {
  registrar(id: string, achado: boolean) {
    const novo = { ...ler() };
    if (achado) novo[id] = Date.now();
    else delete novo[id];
    gravar(novo);
  },
  substituir(q: Quando) {
    gravar(q && typeof q === "object" && !Array.isArray(q) ? q : {});
  },
};
export const useQuando = () => useSyncExternalStore(assinarQuando, ler, () => VAZIO);
