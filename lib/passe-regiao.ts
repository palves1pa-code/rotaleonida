"use client";
// Em qual moeda mostrar o Passe: o servidor sugere pelo país do IP; o usuário pode trocar (fica salvo no aparelho).
import { useEffect, useState } from "react";
import type { Regiao } from "./passe-preco";

const CHAVE = "rotaleonida:passe-regiao";
type Info = { regiao: Regiao; disponiveis: Regiao[] };
// A resposta do servidor fica guardada no aparelho por 3 dias (evita uma chamada à Vercel em cada página)
const CHAVE_INFO = "rotaleonida:passe-regiao-info";
const VALIDADE = 3 * 24 * 3600 * 1000;
let cache: Promise<Info> | null = null;
function lerGuardada(): Info | null {
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE_INFO) ?? "null") as { em: number; info: Info } | null;
    return g && Date.now() - g.em < VALIDADE && Array.isArray(g.info?.disponiveis) ? g.info : null;
  } catch {
    return null;
  }
}
const buscar = () =>
  (cache ??= (() => {
    const g = lerGuardada();
    if (g) return Promise.resolve(g);
    return fetch("/api/passe/preco")
      .then((r) => (r.ok ? (r.json() as Promise<Info>) : Promise.reject()))
      .then((info) => {
        try {
          localStorage.setItem(CHAVE_INFO, JSON.stringify({ em: Date.now(), info }));
        } catch {}
        return info;
      })
      .catch((): Info => ({ regiao: "br", disponiveis: ["br"] }));
  })());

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
