"use client";
// Calculadora: quanto falta para comprar algo e de onde tirar o dinheiro.
// Grátis: quanto falta e a 1ª fonte (a que mais rende). Passe: o plano completo até fechar a conta, com rota no mapa.
import Link from "next/link";
import { useMemo, useState } from "react";
import { Calculator, Lock, MapPin, Route } from "lucide-react";
import type { Alvo, Fonte } from "@/lib/servidor/calculadora";
import { passe, useBloqueado } from "@/lib/passe";
import { useAchados } from "@/lib/progresso";
import { formatarNumero } from "@/lib/texto";
import { evento } from "@/lib/eventos";

const $ = (n: number) => `$${formatarNumero(n)}`;
const num = (s: string) => Number(s.replace(/\D/g, "")) || 0;

export function Calculadora({ alvos, fontes }: { alvos: Alvo[]; fontes: Fonte[] }) {
  const bloqueado = useBloqueado();
  const achados = useAchados();
  const [alvoId, setAlvoId] = useState("");
  const [outro, setOutro] = useState("");
  const [tenho, setTenho] = useState("");
  const alvo = alvos.find((a) => a.id === alvoId);
  const preco = alvo ? alvo.preco : num(outro);
  const falta = Math.max(0, preco - num(tenho));

  // fontes ainda não feitas, da que mais rende para a que menos, até cobrir o que falta
  const plano = useMemo(() => {
    if (!falta) return [];
    const out: Fonte[] = [];
    let soma = 0;
    for (const f of fontes) {
      if (achados.has(f.id)) continue;
      out.push(f);
      soma += f.valor;
      if (soma >= falta) break;
    }
    return out;
  }, [falta, fontes, achados]);
  const somaPlano = plano.reduce((s, f) => s + f.valor, 0);
  const rota = `/?rota=${plano.map((f) => f.slug).join(",")}&titulo=${encodeURIComponent(`Juntar ${$(falta)}`)}`;

  const grupos = useMemo(() => {
    const m = new Map<string, Alvo[]>();
    alvos.forEach((a) => m.set(a.tipo, [...(m.get(a.tipo) ?? []), a]));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [alvos]);

  return (
    <div className="calc">
      <div className="calc-campos">
        <label>
          <span>Quero comprar</span>
          <select
            value={alvoId}
            onChange={(e) => {
              setAlvoId(e.target.value);
              evento("calculadora_alvo");
            }}
          >
            <option value="">Outro valor (digite ao lado)</option>
            {grupos.map(([g, l]) => (
              <optgroup key={g} label={g}>
                {l.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome} · {$(a.preco)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        {!alvo && (
          <label>
            <span>Preço</span>
            <input inputMode="numeric" value={outro} onChange={(e) => setOutro(e.target.value)} placeholder="$ 50.000" />
          </label>
        )}
        <label>
          <span>Tenho agora</span>
          <input inputMode="numeric" value={tenho} onChange={(e) => setTenho(e.target.value)} placeholder="$ 0" />
        </label>
      </div>

      {preco > 0 && (
        <div className="calc-resultado">
          <Calculator size={22} aria-hidden />
          {falta === 0 ? (
            <p>
              <b>Já dá para comprar.</b> Sobram {$(num(tenho) - preco)}.
            </p>
          ) : (
            <p>
              Faltam <b>{$(falta)}</b>
              {alvo ? ` para ${alvo.nome}` : ""}.
            </p>
          )}
        </div>
      )}

      {falta > 0 && plano.length > 0 && (
        <section className="banco-bloco">
          <h2>De onde tirar o dinheiro</h2>
          <p className="dica">
            Em ordem do que mais rende, pulando o que você já marcou no mapa. Roubos contam pelo menor valor que as fontes citam.
          </p>
          <ol className="calc-plano">
            {plano.map((f, k) => {
              const fechado = bloqueado && k > 0;
              return (
                <li key={f.id} className={fechado ? "plano-borrado" : undefined} aria-hidden={fechado || undefined}>
                  <span>
                    <b>{fechado ? "•••••• ••••" : f.nome}</b>
                    <small>{f.tipo}</small>
                  </span>
                  <b className="calc-valor">
                    {f.faixa ? "a partir de " : ""}
                    {$(f.valor)}
                  </b>
                  {!fechado && (
                    <Link prefetch={false} className="icone-btn" href={`/?p=${f.slug}`} aria-label={`Ver ${f.nome} no mapa`}>
                      <MapPin size={16} />
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="dica">
            {plano.length} {plano.length === 1 ? "parada" : "paradas"} somam {$(somaPlano)}
            {somaPlano < falta ? `: ainda faltariam ${$(falta - somaPlano)} (acabaram as fontes com valor conhecido)` : ""}.
          </p>
          {bloqueado ? (
            <button className="chip chip-passe" onClick={() => passe.abrir("plano")}>
              <Lock size={13} strokeWidth={2.5} aria-hidden /> Ver o plano completo e a rota
              <span className="passe-mini">Passe</span>
            </button>
          ) : (
            <Link prefetch={false} className="btn btn-principal" href={rota}>
              <Route size={16} aria-hidden /> Fazer esta rota no mapa
            </Link>
          )}
        </section>
      )}
    </div>
  );
}
