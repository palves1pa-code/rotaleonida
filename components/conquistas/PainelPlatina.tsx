"use client";
// Painel do topo da página Platina e 100%: dois anéis de progresso (conquistas e itens do mapa)
// e quantos troféus de cada tipo já foram marcados.
import { useEffect, useMemo, useState } from "react";
import { Map as IconeMapa, Trophy } from "lucide-react";
import type { Conquista } from "@/components/ListaConquistas";
import { CATEGORIAS_CEM } from "@/components/ChecklistCem";
import { decodificar, type PontoCliente } from "@/lib/pontos-cliente";
import { useAchados } from "@/lib/progresso";
import { urlDados } from "@/lib/versao";

const TIPOS: { id: Conquista["trofeu"]; nome: string }[] = [
  { id: "platina", nome: "Platina" },
  { id: "ouro", nome: "Ouro" },
  { id: "prata", nome: "Prata" },
  { id: "bronze", nome: "Bronze" },
];

function Anel({ pct, cor }: { pct: number; cor: string }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <svg className="platina-anel" viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r={r} fill="none" stroke="rgb(255 255 255 / .08)" strokeWidth="9" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke={cor}
        strokeWidth="9"
        strokeLinecap={pct > 0 ? "round" : "butt"}
        strokeDasharray={`${(Math.min(100, pct) / 100) * c} ${c}`}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="55" textAnchor="middle" fontSize="20" fontWeight="800" fill="currentColor">
        {Math.floor(pct)}%
      </text>
    </svg>
  );
}

export function PainelPlatina({ conquistas }: { conquistas: Conquista[] }) {
  const achados = useAchados();
  const [pontos, setPontos] = useState<PontoCliente[] | null>(null);
  useEffect(() => {
    fetch(urlDados("pontos.min.json"))
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => setPontos(decodificar(j)))
      .catch(() => setPontos([]));
  }, []);

  const feitas = conquistas.filter((c) => achados.has(`conquista:${c.id}`));
  const pontosG = feitas.reduce((s, c) => s + c.pontos, 0);
  const totalG = conquistas.reduce((s, c) => s + c.pontos, 0);

  const cem = useMemo(() => {
    const ids = new Set<string>(CATEGORIAS_CEM);
    const porCat = new Map<string, { total: number; feitos: number }>();
    for (const p of pontos ?? []) {
      if (!ids.has(p.categoria)) continue;
      const c = porCat.get(p.categoria) ?? { total: 0, feitos: 0 };
      c.total++;
      if (achados.has(p.id)) c.feitos++;
      porCat.set(p.categoria, c);
    }
    const lista = [...porCat.values()];
    return {
      total: lista.reduce((s, c) => s + c.total, 0),
      feitos: lista.reduce((s, c) => s + c.feitos, 0),
      completas: lista.filter((c) => c.total && c.feitos === c.total).length,
      categorias: lista.length,
    };
  }, [pontos, achados]);

  return (
    <div className="platina-painel">
      <div className="platina-card">
        <Anel pct={(feitas.length / conquistas.length) * 100} cor="#b9d6f2" />
        <div className="platina-card__texto">
          <span className="platina-card__rotulo">
            <Trophy size={14} aria-hidden /> Platina
          </span>
          <b>
            {feitas.length} <small>de {conquistas.length} conquistas</small>
          </b>
          <small>
            {pontosG} de {totalG} pontos (Xbox)
          </small>
          <ul className="platina-tipos">
            {TIPOS.map((t) => {
              const tot = conquistas.filter((c) => c.trofeu === t.id).length;
              const ok = feitas.filter((c) => c.trofeu === t.id).length;
              return (
                <li key={t.id} className={`trofeu-${t.id}`} title={t.nome}>
                  <Trophy size={13} aria-hidden /> {ok}/{tot}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="platina-card">
        <Anel pct={cem.total ? (cem.feitos / cem.total) * 100 : 0} cor="#ffc145" />
        <div className="platina-card__texto">
          <span className="platina-card__rotulo">
            <IconeMapa size={14} aria-hidden /> 100% do mapa
          </span>
          <b>
            {pontos ? cem.feitos.toLocaleString("pt-BR") : "…"} <small>de {pontos ? cem.total.toLocaleString("pt-BR") : "…"} itens</small>
          </b>
          <small>
            {cem.completas} de {cem.categorias || "…"} categorias completas
          </small>
        </div>
      </div>
    </div>
  );
}
