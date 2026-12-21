"use client";
// Fichas de veículos e armas raras (Map Genie, uso autorizado), carregadas sob demanda.
import { urlDados } from "@/lib/versao";
import { useEffect, useState } from "react";
import { midia } from "@/lib/site";

export interface FichaRaro {
  onde: string | null;
  ficha: [string, string][];
  link: string;
  /** quantas fotos existem em /midia/r/{id}-{n}.webp */
  fotos?: number;
  /** de onde vem a ficha (padrão: Map Genie) */
  fonte?: "gtabase";
}

export const urlFotoRaro = (id: string, n = 1) => midia(`/midia/r/${id}-${n}.webp`);

type Tabela = Record<string, FichaRaro>;
let cache: Promise<Tabela> | null = null;
export const carregarFichas = (): Promise<Tabela> =>
  (cache ??= fetch(urlDados("raros.json"))
    .then((r): Promise<Tabela> => (r.ok ? r.json() : Promise.resolve({})))
    .catch((): Tabela => ({})));

export function useFichaRaro(id: string) {
  const [ficha, setFicha] = useState<FichaRaro | null>(null);
  useEffect(() => {
    if (!id.startsWith("rv-")) return setFicha(null);
    let vivo = true;
    carregarFichas().then((t) => vivo && setFicha(t[id] ?? null));
    return () => {
      vivo = false;
    };
  }, [id]);
  return ficha;
}
