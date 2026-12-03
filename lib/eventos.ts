"use client";
// Eventos de uso, para saber quais recursos as pessoas usam antes de decidir o que entra no Passe.
// Vão para o Microsoft Clarity (filtro "Eventos personalizados"), quando ele estiver ligado,
// e para o Vercel Analytics (eventos personalizados só aparecem lá no plano pago).
import { track } from "@vercel/analytics";

type Clarity = (acao: "event" | "set", ...args: string[]) => void;

export function evento(nome: string, dados?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  try {
    (window as unknown as { clarity?: Clarity }).clarity?.("event", nome);
    track(nome, dados);
  } catch {
    /* medição nunca pode quebrar o site */
  }
}
