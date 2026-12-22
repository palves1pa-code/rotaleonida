"use client";
// Lista de conquistas/troféus com marcação (salva junto com o progresso) e proteção contra spoiler.
import { useState } from "react";
import Link from "next/link";
import { Check, Cloud, EyeOff, MapPin, Trophy } from "lucide-react";
import { progresso, useAchados } from "@/lib/progresso";
import { useLogado } from "@/lib/passe";
import { entrarComGoogle } from "@/lib/nuvem";

export interface Conquista {
  id: string;
  nome: string;
  trofeu: "platina" | "ouro" | "prata" | "bronze";
  pontos: number;
  requisito: string;
  comoConseguir: string | null;
  tipo: string;
  missao: string | null;
  capitulo: number | null;
  categoriaMapa: string | null;
  spoiler: boolean;
  fonte: string;
}

const TIPOS: [string, string][] = [
  ["historia", "História"],
  ["atividade", "Atividades"],
  ["desafio", "Desafios"],
  ["colecionavel", "Colecionáveis"],
  ["exploracao", "Exploração"],
  ["outro", "Outras"],
];
const TROFEU: Record<Conquista["trofeu"], string> = { platina: "Platina", ouro: "Ouro", prata: "Prata", bronze: "Bronze" };
const chave = (id: string) => `conquista:${id}`;
const COR: Record<Conquista["trofeu"], string> = { platina: "#b9d6f2", ouro: "#ffc145", prata: "#c9ccd3", bronze: "#d49a6a" };

export function ListaConquistas({ conquistas }: { conquistas: Conquista[] }) {
  const achados = useAchados();
  const logado = useLogado();
  const [ver, setVer] = useState<Set<string>>(new Set());
  const [filtro, setFiltro] = useState<string | null>(null);
  const [soFaltam, setSoFaltam] = useState(false);
  const feitas = conquistas.filter((c) => achados.has(chave(c.id))).length;
  const pontos = conquistas.filter((c) => achados.has(chave(c.id))).reduce((s, c) => s + c.pontos, 0);
  const total = conquistas.reduce((s, c) => s + c.pontos, 0);

  return (
    <>
      <div className="progresso" aria-label="Progresso das conquistas">
        <div className="progresso-barra">
          <span style={{ width: `${(feitas / conquistas.length) * 100}%` }} />
        </div>
        <small>
          {feitas} de {conquistas.length} conquistas · {pontos} de {total} pontos (Xbox)
        </small>
      </div>
      {logado ? (
        <p className="dica conquistas-nuvem">
          <Cloud size={14} aria-hidden /> Seus troféus ficam salvos na sua conta: abra em qualquer aparelho e continue de onde parou.
        </p>
      ) : (
        <button className="chip conquistas-nuvem" onClick={() => entrarComGoogle()}>
          <Cloud size={15} aria-hidden /> Entrar com o Google para guardar seus troféus em qualquer aparelho
        </button>
      )}
      <div className="filtros">
        <button className="chip chip-mini" aria-pressed={!filtro} onClick={() => setFiltro(null)}>
          Todas
        </button>
        {TIPOS.filter(([t]) => conquistas.some((c) => c.tipo === t)).map(([t, nome]) => (
          <button key={t} className="chip chip-mini" aria-pressed={filtro === t} onClick={() => setFiltro(filtro === t ? null : t)}>
            {nome}
          </button>
        ))}
        <button className="chip chip-mini" aria-pressed={soFaltam} onClick={() => setSoFaltam((v) => !v)}>
          Só as que faltam
        </button>
      </div>
      <ul className="lista-conquistas">
        {conquistas
          .filter((c) => (!filtro || c.tipo === filtro) && (!soFaltam || !achados.has(chave(c.id))))
          .map((c) => {
            const feita = achados.has(chave(c.id));
            const oculta = c.spoiler && !feita && !ver.has(c.id);
            return (
              <li key={c.id} className={`conquista ${feita ? "feita" : ""}`} style={{ borderLeftColor: COR[c.trofeu] }}>
                <button
                  className={`caixa ${feita ? "marcada" : ""}`}
                  onClick={() => progresso.definir(chave(c.id), !feita)}
                  aria-pressed={feita}
                  aria-label={`Marcar ${c.nome} como conquistada`}
                >
                  {feita && <Check size={14} strokeWidth={3} />}
                </button>
                <div className="conquista-texto">
                  <span className={`selo-trofeu trofeu-${c.trofeu}`}>
                    <Trophy size={12} aria-hidden /> {TROFEU[c.trofeu]}
                    {c.pontos > 0 && ` · ${c.pontos} G`}
                  </span>
                  {oculta ? (
                    <button className="spoiler" onClick={() => setVer(new Set(ver).add(c.id))}>
                      <EyeOff size={14} aria-hidden /> Conquista com spoiler da história: toque para ver
                    </button>
                  ) : (
                    <>
                      <b>{c.nome}</b>
                      <p>{c.requisito}</p>
                      {c.comoConseguir && <p className="dica">{c.comoConseguir}</p>}
                      {c.categoriaMapa && (
                        <Link prefetch={false} className="chip chip-mini" href={`/?categoria=${c.categoriaMapa}`}>
                          <MapPin size={14} aria-hidden /> Ver no mapa
                        </Link>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
      </ul>
    </>
  );
}
