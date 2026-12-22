"use client";
// Lista de códigos com busca (nome, lugar ou o próprio código) e filtro por grupo.
import { useMemo, useState } from "react";
import { AlertTriangle, Lock, Search } from "lucide-react";
import { passe, useBloqueado } from "@/lib/passe";

export type Codigo = {
  grupo: "historia" | "operacoes" | "mundo";
  alvo: string;
  alvoEn: string;
  local: string;
  localEn: string;
  codigo: string;
  como: string;
  comoEn: string;
  missao: string | null;
  missaoEn: string | null;
  fontes: string[];
  aviso: string | null;
  avisoEn: string | null;
};
type Fontes = Record<string, { nome: string; url: string }>;

const GRUPOS = {
  historia: ["Missões da história", "Story missions"],
  operacoes: ["Operações ilegais (esconderijos de gangues)", "Illegal Operations (gang hideouts)"],
  mundo: ["Mundo aberto, segredos e computadores", "Open world, secrets and computers"],
} as const;

const sem = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function ListaCodigos({ codigos, fontes, en }: { codigos: Codigo[]; fontes: Fontes; en: boolean }) {
  const bloqueado = useBloqueado();
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState<Codigo["grupo"] | "todos">("todos");
  const lista = useMemo(() => {
    const q = sem(busca.trim());
    return codigos.filter(
      (c) =>
        (grupo === "todos" || c.grupo === grupo) &&
        (!q || sem([c.alvo, c.alvoEn, c.local, bloqueado ? "" : c.codigo, c.missao ?? "", c.missaoEn ?? ""].join(" ")).includes(q)),
    );
  }, [codigos, busca, grupo, bloqueado]);
  // sem o Passe, só o 1º código de cada grupo fica aberto (amostra); os outros ficam borrados
  const abertos = useMemo(() => new Set((["historia", "operacoes", "mundo"] as const).map((g) => codigos.find((c) => c.grupo === g)).filter(Boolean)), [codigos]);

  return (
    <div className="codigos">
      <label className="codigos-busca">
        <Search size={18} aria-hidden />
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder={en ? "Search: Kingpin, Balsero, laptop, 0300…" : "Buscar: Kingpin, Balsero, laptop, 0300…"}
          aria-label={en ? "Search codes" : "Buscar códigos"}
        />
      </label>
      <div className="codigos-filtros" role="group" aria-label={en ? "Filter" : "Filtrar"}>
        {(["todos", "historia", "operacoes", "mundo"] as const).map((g) => (
          <button key={g} className={`chip ${grupo === g ? "ativo" : ""}`} aria-pressed={grupo === g} onClick={() => setGrupo(g)}>
            {g === "todos" ? (en ? "All" : "Todos") : GRUPOS[g][en ? 1 : 0].split(" (")[0]}{" "}
            <small>{g === "todos" ? codigos.length : codigos.filter((c) => c.grupo === g).length}</small>
          </button>
        ))}
      </div>
      {bloqueado && (
        <button className="chip chip-passe" onClick={() => passe.abrir("codigo")}>
          <Lock size={13} strokeWidth={2.5} aria-hidden /> {en ? `Unlock all ${codigos.length} codes` : `Liberar os ${codigos.length} códigos`}
          <span className="passe-mini">Passe</span>
        </button>
      )}
      {(["historia", "operacoes", "mundo"] as const).map((g) => {
        const doGrupo = lista.filter((c) => c.grupo === g);
        if (!doGrupo.length) return null;
        return (
          <section key={g}>
            <h2>{GRUPOS[g][en ? 1 : 0]}</h2>
            <ul className="codigos-lista">
              {doGrupo.map((c) => {
                const aviso = en ? c.avisoEn : c.aviso;
                const missao = en ? c.missaoEn : c.missao;
                return (
                  <li key={c.alvo + c.codigo} className="codigo">
                    <div className="codigo__topo">
                      <span>
                        <b>{en ? c.alvoEn : c.alvo}</b>
                        <small>
                          {en ? c.localEn : c.local}
                          {missao && <> · {missao}</>}
                        </small>
                      </span>
                      {bloqueado && !abertos.has(c) ? (
                        <button className="codigo__num codigo__num--pago" onClick={() => passe.abrir("codigo")} aria-label={en ? "See code with the Pass" : "Ver o código com o Passe"}>
                          <span className="plano-borrado" aria-hidden>
                            {"0".repeat(Math.min(c.codigo.length, 8))}
                          </span>
                          <Lock size={14} aria-hidden />
                        </button>
                      ) : (
                        <code className={`codigo__num${c.codigo.length > 8 ? " codigo__num--longo" : ""}`}>{c.codigo}</code>
                      )}
                    </div>
                    <p>{en ? c.comoEn : c.como}</p>
                    {aviso && (
                      <p className="codigo__aviso">
                        <AlertTriangle size={14} aria-hidden /> {aviso}
                      </p>
                    )}
                    <p className="codigo__fontes">
                      {c.fontes.length > 1 ? (en ? `${c.fontes.length} sources: ` : `${c.fontes.length} fontes: `) : en ? "Source: " : "Fonte: "}
                      {c.fontes.map((f, i) => (
                        <span key={f}>
                          {i > 0 && ", "}
                          <a href={fontes[f].url} target="_blank" rel="noopener nofollow">
                            {fontes[f].nome}
                          </a>
                        </span>
                      ))}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {!lista.length && <p>{en ? "Nothing found. Try another word or number." : "Nada encontrado. Tente outra palavra ou número."}</p>}
    </div>
  );
}
