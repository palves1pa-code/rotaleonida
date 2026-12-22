"use client";
// Sequência de dias jogando: dias (no horário do aparelho) em que a pessoa marcou algum achado
// (datas de lib/progresso/quando, que já vão para a nuvem) ou cumpriu um item da meta de hoje.
import { useMemo, useSyncExternalStore } from "react";
import { useQuando } from "./progresso/quando";

const CHAVE = "rotaleonida:dias-meta:v1";
const ouvintes = new Set<() => void>();
let cache: string | null = null;
const lerDias = () => {
  if (cache != null) return cache;
  if (typeof window === "undefined") return "[]";
  try {
    cache = localStorage.getItem(CHAVE) ?? "[]";
  } catch {
    cache = "[]";
  }
  return cache;
};

export const diaDe = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Marca hoje como dia jogado (item da meta cumprido) */
export function registrarDiaMeta() {
  let dias: string[] = [];
  try {
    dias = JSON.parse(lerDias());
  } catch {}
  const h = diaDe(Date.now());
  if (dias.includes(h)) return;
  cache = JSON.stringify([...dias, h].slice(-120));
  try {
    localStorage.setItem(CHAVE, cache);
  } catch {}
  ouvintes.forEach((f) => f());
}

const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
};

export function useSequencia() {
  const q = useQuando();
  const bruto = useSyncExternalStore(assinar, lerDias, () => "[]");
  return useMemo(() => {
    const dias = new Set<string>(Object.values(q).map(diaDe));
    try {
      (JSON.parse(bruto) as string[]).forEach((d) => dias.add(d));
    } catch {}
    const DIA = 86400000;
    const agora = Date.now();
    const hojeAtivo = dias.has(diaDe(agora));
    // a sequência segue viva se a pessoa jogou ontem e ainda não jogou hoje
    let n = 0;
    for (let t = hojeAtivo ? agora : agora - DIA; dias.has(diaDe(t)); t -= DIA) n++;
    const semana = Array.from({ length: 7 }, (_, k) => {
      const t = agora - (6 - k) * DIA;
      return { dia: diaDe(t), ativo: dias.has(diaDe(t)) };
    });
    let recorde = 0;
    let corrida = 0;
    [...dias].sort().forEach((d, i, l) => {
      const anterior = i > 0 ? Date.parse(`${l[i - 1]}T12:00:00`) : 0;
      corrida = i > 0 && Date.parse(`${d}T12:00:00`) - anterior < DIA * 1.5 ? corrida + 1 : 1;
      recorde = Math.max(recorde, corrida);
    });
    return { dias: n, hojeAtivo, semana, recorde };
  }, [q, bruto]);
}
