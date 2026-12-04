"use client";
// Idioma da tela do mapa: português (padrão), inglês e espanhol.
// A frase em português é a própria chave: t("Buscar lugar") devolve a tradução ou, se faltar, o português.
// Escolha salva no navegador; na primeira visita segue o idioma do navegador. ?lang=en|es|pt força.
import { useCallback, useSyncExternalStore } from "react";
import { evento } from "./eventos";
import { definirLocaleNumeros } from "./texto";
import { traduzir, type Idioma } from "./traducao";
export { traduzir, type Idioma };

export const IDIOMAS: { id: Idioma; sigla: string; nome: string }[] = [
  { id: "pt", sigla: "PT", nome: "Português" },
  { id: "en", sigla: "EN", nome: "English" },
  { id: "es", sigla: "ES", nome: "Español" },
];
const CHAVE = "rotaleonida:idioma";
const ouvintes = new Set<() => void>();
const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
};
const valido = (v: string | null | undefined): v is Idioma => v === "pt" || v === "en" || v === "es";

let atual: Idioma | null = null;
function ler(): Idioma {
  if (atual) return atual;
  let escolhido: Idioma = "pt";
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    const salvo = localStorage.getItem(CHAVE);
    if (valido(q)) {
      escolhido = q;
      localStorage.setItem(CHAVE, q);
    } else if (valido(salvo)) escolhido = salvo;
    else {
      const nav = (navigator.languages?.[0] ?? navigator.language ?? "pt").toLowerCase();
      escolhido = nav.startsWith("pt") ? "pt" : nav.startsWith("es") ? "es" : "en";
    }
  } catch {}
  atual = escolhido;
  aplicarNoDocumento(escolhido);
  return escolhido;
}
function aplicarNoDocumento(i: Idioma) {
  try {
    // Só o mapa (/) é traduzido na tela; as páginas de conteúdo mantêm o idioma do próprio texto
    if (window.location.pathname !== "/") return;
    document.documentElement.lang = i === "pt" ? "pt-BR" : i;
  } catch {}
}

export function definirIdioma(i: Idioma) {
  atual = i;
  try {
    localStorage.setItem(CHAVE, i);
  } catch {}
  aplicarNoDocumento(i);
  evento("idioma_trocado", { idioma: i });
  ouvintes.forEach((f) => f());
}

/** Idioma atual (no servidor e na hidratação, sempre "pt") */
export function useIdioma(): Idioma {
  const i = useSyncExternalStore<Idioma>(assinar, ler, () => "pt");
  // Os números (formatarNumero) acompanham o idioma desta renderização: 5.549 em PT/ES, 5,549 em EN
  definirLocaleNumeros(i === "en" ? "en-US" : i === "es" ? "es-ES" : "pt-BR");
  return i;
}

type Vars = Record<string, string | number>;

/** t("Frase em português", { n: 3 }) */
export function useT() {
  const idioma = useIdioma();
  return useCallback((pt: string, vars?: Vars) => traduzir(idioma, pt, vars), [idioma]);
}
