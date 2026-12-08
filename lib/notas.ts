"use client";
// Notas pessoais por local ({ id do ponto: texto }). Ficam no aparelho e vão para a nuvem com a conta grátis.
import { useSyncExternalStore } from "react";
import { conta } from "./passe";
import { evento } from "./eventos";

export type Notas = Record<string, string>;
const CHAVE = "rotaleonida:notas:v1";
const VAZIO: Notas = {};
export const NOTA_MAX = 500;
let atual: Notas | null = null;
const ouvintes = new Set<() => void>();

function ler(): Notas {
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
function gravar(novo: Notas) {
  atual = novo;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {}
  ouvintes.forEach((f) => f());
}

export const lerNotas = () => ler();
export function assinarNotas(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

export const notas = {
  /** Salva (ou apaga, com texto vazio). Pede a conta grátis como o progresso. Devolve false se barrou. */
  definir(id: string, texto: string) {
    if (conta.exigir("progresso")) return false;
    const limpo = texto.trim().slice(0, NOTA_MAX);
    const novo = { ...ler() };
    if (limpo) novo[id] = limpo;
    else delete novo[id];
    if (limpo && !ler()[id]) evento("nota_criada");
    gravar(novo);
    return true;
  },
  /** Troca tudo (sincronização com a nuvem) */
  substituir(n: Notas) {
    gravar(n && typeof n === "object" && !Array.isArray(n) ? n : {});
  },
};

export const useNotas = () => useSyncExternalStore(assinarNotas, ler, () => VAZIO);
