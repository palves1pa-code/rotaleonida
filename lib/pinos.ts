"use client";
// Pinos próprios do jogador ("deixei o carro aqui"), salvos no aparelho.
// Fase 2: sincronizar com o Supabase mantendo este formato.
import { evento } from "./eventos";
import { useSyncExternalStore } from "react";

export interface Pino {
  id: string;
  lngLat: [number, number];
  nome: string;
  nota: string;
  criadoEm: string;
  /** Pino de arma marcado pelo Arsenal (beta): id em data/armas.json */
  armaId?: string;
}

const CHAVE = "rotaleonida:pinos:v1";
const VAZIO: Pino[] = [];
let atual: Pino[] | null = null;
const ouvintes = new Set<() => void>();

function ler(): Pino[] {
  if (atual) return atual;
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    atual = Array.isArray(v) ? v : [];
  } catch {
    atual = [];
  }
  return atual!;
}
function gravar(novo: Pino[]) {
  atual = novo;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {}
  ouvintes.forEach((f) => f());
}

export const lerPinos = () => ler();
export function assinarPinos(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

export const pinos = {
  /** Troca a lista inteira (sincronização com a nuvem) */
  substituir(lista: Pino[]) {
    gravar(lista);
  },
  criar(lngLat: [number, number], extra: { nome?: string; armaId?: string } = {}): Pino {
    evento("pino_criado");
    const lista = ler();
    const p: Pino = {
      id: `pino-${Date.now().toString(36)}`,
      lngLat,
      nome: extra.nome ?? `Meu pino ${lista.length + 1}`,
      nota: "",
      criadoEm: new Date().toISOString(),
      ...(extra.armaId ? { armaId: extra.armaId } : {}),
    };
    gravar([...lista, p]);
    return p;
  },
  atualizar(id: string, dados: Partial<Pick<Pino, "nome" | "nota">>) {
    gravar(ler().map((p) => (p.id === id ? { ...p, ...dados } : p)));
  },
  remover(id: string) {
    gravar(ler().filter((p) => p.id !== id));
  },
};

export function usePinos() {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      const aoMudar = (e: StorageEvent) => {
        if (e.key === CHAVE) {
          atual = null;
          f();
        }
      };
      window.addEventListener("storage", aoMudar);
      return () => {
        ouvintes.delete(f);
        window.removeEventListener("storage", aoMudar);
      };
    },
    ler,
    () => VAZIO,
  );
}
