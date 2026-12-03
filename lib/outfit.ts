"use client";
// Outfit em montagem: lista de slugs de peças, salva no aparelho. Compartilhável pelo endereço (#o=...).
import { evento } from "./eventos";
import { useSyncExternalStore } from "react";

const CHAVE = "rotaleonida:outfit:v1";
type Estado = { nome: string; pecas: string[] };
const VAZIO: Estado = { nome: "Meu outfit", pecas: [] };

let atual: Estado | null = null;
const ouvintes = new Set<() => void>();

function ler(): Estado {
  if (atual) return atual;
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) ?? "null");
    atual = s && Array.isArray(s.pecas) ? { nome: String(s.nome || VAZIO.nome), pecas: s.pecas.filter((x: unknown) => typeof x === "string") } : VAZIO;
  } catch {
    atual = VAZIO;
  }
  return atual;
}

function gravar(e: Estado) {
  atual = e;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(e));
  } catch {}
  ouvintes.forEach((f) => f());
}

export const outfit = {
  ler,
  definir: (e: Estado) => gravar(e),
  /** Põe a peça; `tirar` são as peças que ela substitui (ex.: outra calça) */
  por(slug: string, tirar: string[] = []) {
    evento("outfit_peca_escolhida");
    const e = ler();
    gravar({ ...e, pecas: [...e.pecas.filter((s) => s !== slug && !tirar.includes(s)), slug] });
  },
  tirar(slug: string) {
    const e = ler();
    gravar({ ...e, pecas: e.pecas.filter((s) => s !== slug) });
  },
  renomear(nome: string) {
    gravar({ ...ler(), nome });
  },
  limpar() {
    gravar({ ...ler(), pecas: [] });
  },
};

const assinar = (f: () => void) => {
  ouvintes.add(f);
  const outraAba = (e: StorageEvent) => {
    if (e.key === CHAVE) {
      atual = null;
      f();
    }
  };
  window.addEventListener("storage", outraAba);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", outraAba);
  };
};

export const useOutfit = () => useSyncExternalStore(assinar, ler, () => VAZIO);

/** Link para compartilhar: /outfit#o=<nome>|slug1,slug2 */
export const linkOutfit = (e: Estado) =>
  `${window.location.origin}/outfit#o=${encodeURIComponent(e.nome)}|${e.pecas.map(encodeURIComponent).join(",")}`;
export function lerLink(hash: string): Estado | null {
  const m = /[#&]o=([^|]*)\|(.*)$/.exec(hash);
  if (!m) return null;
  const pecas = m[2].split(",").filter(Boolean).map(decodeURIComponent);
  return pecas.length ? { nome: decodeURIComponent(m[1]) || VAZIO.nome, pecas } : null;
}

// Regras de troca: só uma peça por grupo (calça, calçado…) ou por tipo dentro do grupo (um corte, uma cor de
// cabelo, um chapéu). Parte de cima, tatuagens e piercings acumulam.
const UM_POR_GRUPO = new Set(["Bottoms", "One Pieces", "Footwear", "Grillz", "Makeup"]);
const UM_POR_TIPO = new Set(["Hair", "Accessories"]);
export type InfoPeca = { grupo: string; tipo: string };

/** Peças do outfit que a nova peça substitui */
export function substituidas(nova: InfoPeca, atuais: string[], info: (slug: string) => InfoPeca | undefined) {
  return atuais.filter((s) => {
    const o = info(s);
    if (!o || o.grupo !== nova.grupo) return false;
    return UM_POR_GRUPO.has(nova.grupo) || (UM_POR_TIPO.has(nova.grupo) && o.tipo === nova.tipo);
  });
}
