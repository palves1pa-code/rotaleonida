"use client";
// Em qual moeda mostrar o Passe: o servidor sugere pelo país do IP; o usuário pode trocar (fica salvo no aparelho).
import { useEffect, useState } from "react";
import type { Regiao } from "./passe-preco";

const CHAVE = "rotaleonida:passe-regiao";
type Info = { regiao: Regiao; disponiveis: Regiao[] };
let cache: Promise<Info> | null = null;
const buscar = () =>
  (cache ??= fetch("/api/passe/preco")
    .then((r) => (r.ok ? (r.json() as Promise<Info>) : Promise.reject()))
    .catch((): Info => ({ regiao: "br", disponiveis: ["br"] })));

export function useRegiaoPasse() {
  const [info, setInfo] = useState<Info>({ regiao: "br", disponiveis: ["br"] });
  useEffect(() => {
    let vivo = true;
    buscar().then((i) => {
      if (!vivo) return;
      let salva: string | null = null;
      try {
        salva = localStorage.getItem(CHAVE);
      } catch {}
      const r = (salva === "br" || salva === "int") && i.disponiveis.includes(salva) ? salva : i.regiao;
      setInfo({ ...i, regiao: r });
    });
    return () => {
      vivo = false;
    };
  }, []);
  const escolher = (regiao: Regiao) => {
    try {
      localStorage.setItem(CHAVE, regiao);
    } catch {}
    setInfo((i) => ({ ...i, regiao }));
  };
  return { ...info, escolher };
}
