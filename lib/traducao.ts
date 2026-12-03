// Tradução pura (serve no servidor e no cliente). A frase em português é a chave.
import { DICIONARIO } from "./i18n";

export type Idioma = "pt" | "en" | "es";

export function traduzir(idioma: Idioma, pt: string, vars?: Record<string, string | number>): string {
  let s = idioma === "pt" ? pt : DICIONARIO[pt]?.[idioma] ?? pt;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}
