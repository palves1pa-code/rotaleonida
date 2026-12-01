"use client";
// Fichas de veículos e armas raras (Map Genie, uso autorizado), carregadas sob demanda.
import { useEffect, useState } from "react";

export interface FichaRaro {
  onde: string | null;
  ondeOriginal: string | null;
  ficha: [string, string][];
  link: string;
}

type Tabela = Record<string, FichaRaro>;
let cache: Promise<Tabela> | null = null;
const carregar = (): Promise<Tabela> =>
  (cache ??= fetch("/data/raros.json")
    .then((r): Promise<Tabela> => (r.ok ? r.json() : Promise.resolve({})))
    .catch((): Tabela => ({})));

export function useFichaRaro(id: string) {
  const [ficha, setFicha] = useState<FichaRaro | null>(null);
  useEffect(() => {
    if (!id.startsWith("mg-")) return setFicha(null);
    let vivo = true;
    carregar().then((t) => vivo && setFicha(t[id] ?? null));
    return () => {
      vivo = false;
    };
  }, [id]);
  return ficha;
}
