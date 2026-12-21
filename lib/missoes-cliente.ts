"use client";
import { useSyncExternalStore } from "react";

export interface LocalMissao {
  nome: string;
  lngLat: [number, number];
  slug?: string;
  id?: string;
  /** true = só a área (cidade/bairro) é conhecida, não o prédio exato */
  aproximado: boolean;
}
export interface Missao {
  id: string;
  /** Título em português: o oficial do jogo quando já transcrito (menu Progresso), senão tradução nossa */
  titulo: string;
  /** Título original em inglês, como na fonte */
  original: string;
  capitulo: number | null;
  ordem: number | null;
  protagonistas: string[] | null;
  contato: string | null;
  resumo: string | null;
  /** resumo oficial do jogo (menu Progresso), quando transcrito */
  resumoJogo?: string;
  locais: LocalMissao[];
  /** Escolha da missão e o que ela muda (só com fonte) */
  escolha: string | null;
  spoiler: boolean;
  /** url = fonte principal; extras = outras fontes consultadas */
  fonte: { url: string; extras?: string[] };
  premium: boolean;
  edicao: string | null;
  /** O que se perde de vez se não for feito/pego durante esta missão (só com fonte) */
  perdiveis?: Perdivel[];
  /** "tarefa" = passo curto da lista do jogo; "opcional" = missão opcional da história; "estranhos" = Strangers & Freaks */
  tipo?: "tarefa" | "opcional" | "estranhos";
  /** Secundária que some de vez se não for feita a tempo */
  perdivel?: boolean;
}
export interface Perdivel {
  texto: string;
  fonte: { nome: string; url: string };
}
export interface Capitulo {
  numero: number;
  titulo: string;
  original: string | null;
  resumo: string | null;
  /** O que se perde de vez ao sair deste capítulo (só com fonte) */
  perdiveis?: Perdivel[];
  /** Id da missão que fecha o capítulo: depois dela, os perdíveis do capítulo somem */
  pontoSemRetorno?: string;
}
export interface DadosMissoes {
  fonte: { nome: string; licenca: string; url: string };
  /** Todas as fontes usadas (a primeira é a principal) */
  fontes?: { nome: string; url: string; licenca?: string }[];
  capitulos: Capitulo[];
  principais: Missao[];
  secundarias: Missao[];
}

// ---- Anti-spoiler: capítulo em que o jogador está (some tudo o que vem depois) ----
const CHAVE = "rotaleonida:capitulo:v1";
export const CAPITULO_PADRAO = 1;
const ouvintes = new Set<() => void>();

function ler(): number {
  try {
    const v = Number(localStorage.getItem(CHAVE));
    return Number.isFinite(v) && localStorage.getItem(CHAVE) !== null ? v : CAPITULO_PADRAO;
  } catch {
    return CAPITULO_PADRAO;
  }
}
export function definirCapitulo(n: number) {
  try {
    localStorage.setItem(CHAVE, String(n));
  } catch {}
  ouvintes.forEach((f) => f());
  window.dispatchEvent(new Event("rl:dados-mudaram"));
}
/** Capítulo salvo, ou null se o jogador nunca escolheu */
export function capituloSalvo(): number | null {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
}
export function useCapitulo() {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    ler,
    () => CAPITULO_PADRAO,
  );
}
/** 99 = "terminei a história" */
export const TERMINEI = 99;
export const visivel = (m: Missao, capitulo: number) => m.capitulo === null || m.capitulo <= capitulo;

// ---- Sem spoiler por progresso: as missões aparecem conforme você marca as anteriores ----
const CHAVE_SEM_SPOILER = "rotaleonida:sem-spoiler:v1";
const ouvintesSS = new Set<() => void>();
const lerSemSpoiler = () => {
  try {
    return localStorage.getItem(CHAVE_SEM_SPOILER) !== "0";
  } catch {
    return true;
  }
};
export function definirSemSpoiler(ligado: boolean) {
  try {
    localStorage.setItem(CHAVE_SEM_SPOILER, ligado ? "1" : "0");
  } catch {}
  ouvintesSS.forEach((f) => f());
}
export function useSemSpoiler() {
  return useSyncExternalStore(
    (f) => {
      ouvintesSS.add(f);
      return () => ouvintesSS.delete(f);
    },
    lerSemSpoiler,
    () => true,
  );
}

/** Missões principais na ordem da história */
export const emOrdem = (principais: Missao[]) =>
  principais
    .map((m, i) => ({ m, i }))
    .sort((a, b) => (a.m.capitulo ?? 0) - (b.m.capitulo ?? 0) || (a.m.ordem ?? a.i) - (b.m.ordem ?? b.i) || a.i - b.i)
    .map((x) => x.m);

/**
 * Próxima missão principal: a primeira não concluída depois da última marcada.
 * Assim, uma missão nova inserida num capítulo que o jogador já passou não faz o progresso voltar.
 * (null = terminou tudo)
 */
export const proximaMissao = (principais: Missao[], concluidas: ReadonlySet<string>) => {
  const ordem = emOrdem(principais);
  let ultima = -1;
  ordem.forEach((m, i) => {
    if (concluidas.has(m.id)) ultima = i;
  });
  return ordem.slice(ultima + 1).find((m) => !concluidas.has(m.id)) ?? null;
};

/** Nome da fonte pelo endereço (para o rodapé dos cartões) */
export const nomeFonte = (url: string) => {
  const host = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  })();
  const nomes: Record<string, string> = {
    "gta.fandom.com": "GTA Wiki",
    "gtabase.com": "GTABase",
    "dexerto.com": "Dexerto",
    "fandomwire.com": "FandomWire",
    "egamers.io": "eGamers",
    "powerpyx.com": "PowerPyx",
  };
  return nomes[host] ?? host;
};

/** Capítulo em que o jogador está, deduzido das missões marcadas */
export const capituloPeloProgresso = (principais: Missao[], concluidas: ReadonlySet<string>) =>
  proximaMissao(principais, concluidas)?.capitulo ?? TERMINEI;
