"use client";
// Páginas em inglês: o documento passa a "en" e o mapa (e o botão de conta) abrem em inglês.
import { useEffect } from "react";
import { definirIdioma, type Idioma } from "@/lib/idioma";

export function IdiomaDaPagina({ idioma }: { idioma: Idioma }) {
  useEffect(() => {
    let salvo: string | null = null;
    try {
      salvo = localStorage.getItem("rotaleonida:idioma");
    } catch {}
    if (salvo !== idioma) definirIdioma(idioma);
    document.documentElement.lang = idioma === "pt" ? "pt-BR" : idioma;
  }, [idioma]);
  return null;
}
