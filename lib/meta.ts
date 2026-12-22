"use client";
// "Meta de hoje": checklist da jogatina (texto livre ou locais do mapa).
// Fica no aparelho e vai para a nuvem com a conta grátis (coluna dados_usuario.meta_dia).
// Item ligado a um local do mapa conta como feito quando o local está marcado como achado (e vice-versa).
import { useSyncExternalStore } from "react";
import { conta } from "./passe";
import { evento } from "./eventos";
import { progresso } from "./progresso";
import { registrarDiaMeta } from "./sequencia";

export type ItemMeta = { id: string; texto: string; ponto?: string; feito: boolean };
export type Meta = { dia: string; itens: ItemMeta[] };

const CHAVE = "rotaleonida:meta-dia:v1";
export const META_MAX_ITENS = 30;
export const META_MAX_TEXTO = 120;
const VAZIA: Meta = { dia: "", itens: [] };
let atual: Meta | null = null;
const ouvintes = new Set<() => void>();

/** Dia no horário do aparelho, "2026-12-11" */
export const hoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function valida(v: unknown): Meta {
  const m = v as Meta;
  if (!m || typeof m !== "object" || !Array.isArray(m.itens)) return { dia: "", itens: [] };
  return {
    dia: typeof m.dia === "string" ? m.dia : "",
    itens: m.itens
      .filter((i) => i && typeof i.id === "string" && typeof i.texto === "string")
      .slice(0, META_MAX_ITENS)
      .map((i) => ({ id: i.id, texto: i.texto.slice(0, META_MAX_TEXTO), ponto: typeof i.ponto === "string" ? i.ponto : undefined, feito: Boolean(i.feito) })),
  };
}
function ler(): Meta {
  if (atual) return atual;
  if (typeof window === "undefined") return VAZIA;
  try {
    atual = valida(JSON.parse(localStorage.getItem(CHAVE) ?? "null"));
  } catch {
    atual = { dia: "", itens: [] };
  }
  return atual;
}
function gravar(nova: Meta) {
  atual = nova;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(nova));
  } catch {}
  ouvintes.forEach((f) => f());
}
const novoId = () => Math.random().toString(36).slice(2, 10);

export const lerMeta = () => ler();
export function assinarMeta(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

export const meta = {
  /** Adiciona um item (texto livre ou um local). Pede a conta grátis. Devolve false se barrou ou se já está na lista. */
  adicionar(texto: string, ponto?: string) {
    if (conta.exigir("progresso")) return false;
    const limpo = texto.trim().slice(0, META_MAX_TEXTO);
    const m = ler();
    if (!limpo || m.itens.length >= META_MAX_ITENS) return false;
    if (ponto && m.itens.some((i) => i.ponto === ponto)) return false;
    // lista vazia de outro dia: começa o dia de hoje
    const dia = m.itens.length ? m.dia || hoje() : hoje();
    gravar({ dia, itens: [...m.itens, { id: novoId(), texto: limpo, ponto, feito: false }] });
    evento("meta_item", { local: Boolean(ponto) });
    return true;
  },
  alternar(id: string) {
    const m = ler();
    const item = m.itens.find((i) => i.id === id);
    if (!item) return;
    const feito = !(item.feito || (item.ponto ? progresso.ler().has(item.ponto) : false));
    if (item.ponto) progresso.definir(item.ponto, feito);
    gravar({ ...m, itens: m.itens.map((i) => (i.id === id ? { ...i, feito } : i)) });
    if (feito) {
      registrarDiaMeta();
      evento("meta_feito");
    }
  },
  remover(id: string) {
    const m = ler();
    gravar({ ...m, itens: m.itens.filter((i) => i.id !== id) });
  },
  /** Tira os feitos e passa os pendentes para hoje */
  continuarHoje(achados: ReadonlySet<string>) {
    const m = ler();
    gravar({ dia: hoje(), itens: m.itens.filter((i) => !(i.feito || (i.ponto && achados.has(i.ponto)))) });
  },
  limpar() {
    gravar({ dia: hoje(), itens: [] });
  },
  /** Troca tudo (sincronização com a nuvem) */
  substituir(m: unknown) {
    gravar(valida(m));
  },
};

export const useMeta = () => useSyncExternalStore(assinarMeta, ler, () => VAZIA);
export const estaFeito = (i: ItemMeta, achados: ReadonlySet<string>) => i.feito || (i.ponto ? achados.has(i.ponto) : false);
