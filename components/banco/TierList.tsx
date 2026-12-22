"use client";
// Tier list: todos os nomes abertos; o "por que está aqui" e o custo-benefício ficam com o Passe
// (aberto no 1º de cada tier, como nos rankings).
import Link from "next/link";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import type { ItemTier, Tier } from "@/lib/servidor/tier";
import { passe, useBloqueado } from "@/lib/passe";
import { formatarNumero } from "@/lib/texto";
import { FotoItem } from "./BancoLista";

type Lista = { grupos: Record<Tier, ItemTier[]>; total: number };
const COR: Record<Tier, string> = { S: "#FF3D9A", A: "#FFC145", B: "#3DDC97", C: "#4D9BFF" };

export function TierList({ carros, armas }: { carros: Lista; armas: Lista }) {
  const bloqueado = useBloqueado();
  const [aba, setAba] = useState<"carros" | "armas">("carros");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tipo") === "armas") setAba("armas");
  }, []);
  const l = aba === "carros" ? carros : armas;
  const base = aba === "carros" ? "/veiculos" : "/armas";
  const custo = armas.grupos.S.concat(armas.grupos.A, armas.grupos.B, armas.grupos.C)
    .filter((a) => a.custo)
    .sort((a, b) => (b.custo ?? 0) - (a.custo ?? 0))
    .slice(0, 5);
  return (
    <>
      <div className="filtro-tipos" role="tablist">
        <button role="tab" className="chip" aria-selected={aba === "carros"} aria-pressed={aba === "carros"} onClick={() => setAba("carros")}>
          Carros e motos ({carros.total})
        </button>
        <button role="tab" className="chip" aria-selected={aba === "armas"} aria-pressed={aba === "armas"} onClick={() => setAba("armas")}>
          Armas ({armas.total})
        </button>
      </div>
      <div className="tier-lista">
        {(Object.keys(l.grupos) as Tier[]).map((t) => (
          <section key={t} className="tier-linha" aria-label={`Tier ${t}`}>
            <span className="tier-letra" style={{ background: COR[t] }}>
              {t}
            </span>
            <ul>
              {l.grupos[t].map((it, k) => {
                const fechado = bloqueado && k > 0;
                return (
                  <li key={it.id}>
                    <Link prefetch={false} href={`${base}/${it.id}`} className="tier-item">
                      <FotoItem foto={it.foto} silhueta={it.silhueta} nome={it.nome} tipo={aba === "carros" ? "veiculo" : "arma"} />
                      <b>{it.nome}</b>
                      <small className={fechado ? "plano-borrado" : undefined} aria-hidden={fechado || undefined}>
                        {fechado ? "Nota •,• · ••••• •,•" : `Nota ${it.nota.toLocaleString("pt-BR")} · ${it.fortes.join(" · ")}`}
                      </small>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {bloqueado && (
        <button className="chip chip-passe" onClick={() => passe.abrir("ranking")}>
          <Lock size={13} strokeWidth={2.5} aria-hidden /> Ver a nota e o porquê de cada um
          <span className="passe-mini">Passe</span>
        </button>
      )}
      {aba === "armas" && custo.length > 0 && (
        <section className="banco-bloco">
          <h2>Melhor custo-benefício na loja</h2>
          <p className="dica">Mais nota por cada $1.000 gastos na Ammu-Nation.</p>
          <ol className="tier-custo">
            {custo.map((a, k) => {
              const fechado = bloqueado && k > 0;
              return (
                <li key={a.id} className={fechado ? "plano-borrado" : undefined} aria-hidden={fechado || undefined}>
                  <Link prefetch={false} href={`/armas/${a.id}`} tabIndex={fechado ? -1 : undefined}>
                    {a.nome}
                  </Link>{" "}
                  · nota {a.nota.toLocaleString("pt-BR")} por ${formatarNumero(a.valor ?? 0)}
                </li>
              );
            })}
          </ol>
          {bloqueado && (
            <button className="chip chip-passe" onClick={() => passe.abrir("ranking")}>
              <Lock size={13} strokeWidth={2.5} aria-hidden /> Ver as 5 que mais valem o dinheiro
            </button>
          )}
        </section>
      )}
    </>
  );
}
