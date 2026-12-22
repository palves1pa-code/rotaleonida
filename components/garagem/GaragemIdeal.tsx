"use client";
// Garagem ideal: o jogador escolhe para que quer o carro e quanto pode gastar (registro + tunagem),
// e a gente ordena os carros pelo que importa naquele uso, com onde achar cada um.
import { midia } from "@/lib/site";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Lock, MapPin, Wrench } from "lucide-react";
import { passe, useBloqueado } from "@/lib/passe";
import type { CarroGaragem, Cinco } from "@/lib/garagem";
import { formatarNumero } from "@/lib/texto";
import { evento } from "@/lib/eventos";

type Uso = "corrida" | "fuga" | "terra" | "arrancada" | "galera";
const USOS: { id: Uso; nome: string; dica: string; peso: Cinco }[] = [
  { id: "corrida", nome: "Corrida no asfalto", dica: "velocidade, aceleração e curva no asfalto", peso: [0.35, 0.3, 0.35, 0, 0] },
  { id: "fuga", nome: "Fugir da polícia", dica: "velocidade, aceleração e resistência a batidas", peso: [0.35, 0.35, 0.1, 0, 0.2] },
  { id: "terra", nome: "Terra e mangue", dica: "fora de estrada, aceleração e resistência", peso: [0.15, 0.2, 0, 0.5, 0.15] },
  { id: "arrancada", nome: "Arrancada", dica: "aceleração acima de tudo", peso: [0.3, 0.7, 0, 0, 0] },
  { id: "galera", nome: "Levar a galera", dica: "4 lugares ou mais, bom no asfalto", peso: [0.35, 0.3, 0.35, 0, 0] },
];
const ORCAMENTOS = [10000, 25000, 50000, 100000, 0];
const ATR = ["Velocidade", "Aceleração", "Asfalto", "Terra", "Resistência"];
const $ = (n: number) => `$${formatarNumero(n)}`;

interface Linha {
  c: CarroGaragem;
  at: Cinco;
  tuning: number;
  custo: number | null;
  nota: number;
}

export function GaragemIdeal({ carros }: { carros: CarroGaragem[] }) {
  const [uso, setUso] = useState<Uso>("corrida");
  const [orc, setOrc] = useState(50000);
  const [tunar, setTunar] = useState(true);
  const [motos, setMotos] = useState(true);
  const [qtd, setQtd] = useState(10);

  useEffect(() => setQtd(10), [uso, orc, tunar, motos]);
  const primeira = useRef(true);
  useEffect(() => {
    // só conta quando a pessoa mexe nos filtros (a aba pode estar escondida na Oficina)
    if (primeira.current) return void (primeira.current = false);
    evento("garagem_filtro", { uso, orcamento: orc || "sem-limite", tunar: tunar ? 1 : 0 });
  }, [uso, orc, tunar]);

  const def = USOS.find((u) => u.id === uso)!;
  const lista = useMemo(() => {
    const out: Linha[] = [];
    for (const c of carros) {
      if (c.nr) continue; // não dá para registrar: não fica na garagem
      if (!motos && c.c === "Moto") continue;
      if (uso === "galera" && (c.l ?? 0) < 4) continue;
      const build = uso === "terra" ? c.mo : c.mx;
      const custoBuild = uso === "terra" ? c.moC : c.mxC;
      if (tunar && (!build || custoBuild == null)) continue;
      const at = tunar ? build! : c.st;
      const tuning = tunar ? custoBuild! : 0;
      const custo = c.r != null ? c.r + tuning : null;
      if (orc && (custo == null || custo > orc)) continue;
      const nota = at.reduce((s, x, i) => s + x * def.peso[i], 0);
      out.push({ c, at, tuning, custo, nota });
    }
    return out.sort((a, b) => b.nota - a.nota || (a.custo ?? 1e9) - (b.custo ?? 1e9));
  }, [carros, uso, orc, tunar, motos, def]);

  // Sem o Passe: o 1º carro aparece, os seguintes ficam borrados (como nos rankings)
  const bloqueado = useBloqueado();
  const mostrar = bloqueado ? Math.min(lista.length, 4) : qtd;
  const comTunagem = useMemo(() => carros.filter((c) => c.mx).length, [carros]);

  return (
    <div className="garagem">
      <div className="sessao__perguntas">
        <div>
          <span className="sessao__rotulo">Para que você quer o carro?</span>
          {USOS.map((u) => (
            <button key={u.id} className={`chip ${uso === u.id ? "ativo" : ""}`} aria-pressed={uso === u.id} onClick={() => setUso(u.id)}>
              {u.nome}
            </button>
          ))}
        </div>
        <div>
          <span className="sessao__rotulo">Quanto pode gastar (registro + tunagem)?</span>
          {ORCAMENTOS.map((o) => (
            <button key={o} className={`chip ${orc === o ? "ativo" : ""}`} aria-pressed={orc === o} onClick={() => setOrc(o)}>
              {o ? `até ${$(o)}` : "Sem limite"}
            </button>
          ))}
        </div>
        <div>
          <button className={`chip ${tunar ? "ativo" : ""}`} aria-pressed={tunar} onClick={() => setTunar(!tunar)}>
            <Wrench size={14} aria-hidden /> Com tunagem máxima
          </button>
          <button className={`chip ${motos ? "ativo" : ""}`} aria-pressed={motos} onClick={() => setMotos(!motos)}>
            Incluir motos
          </button>
        </div>
      </div>

      <p className="garagem__resumo">
        {lista.length ? (
          <>
            <b>{lista.length}</b> {lista.length === 1 ? "carro serve" : "carros servem"}. Ordem por {def.dica}
            {tunar ? ", já com a tunagem de desempenho no máximo" : ", de fábrica"}.
          </>
        ) : (
          <>Nenhum carro registrável cabe nesse orçamento. Tente um valor maior{tunar ? " ou desligue a tunagem" : ""}.</>
        )}
      </p>

      <ol className="garagem__lista">
        {lista.slice(0, mostrar).map(({ c, at, tuning, custo, nota }, i) => (
          <Fragment key={c.id}>
          {bloqueado && i === 1 && (
            <li className="garagem__passe">
              <button className="chip chip-passe" onClick={() => passe.abrir("garagem")}>
                <Lock size={13} strokeWidth={2.5} aria-hidden /> Ver os outros {lista.length - 1} da lista
                <span className="passe-mini">Passe</span>
              </button>
            </li>
          )}
          <li
            className={`garagem__carro ${bloqueado && i > 0 ? "plano-borrado" : ""}`}
            inert={bloqueado && i > 0}
          >
            <div className="garagem__topo">
              <span className="garagem__pos">{i + 1}º</span>
              {c.ft && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="garagem__foto" src={midia(`/midia/v/${c.id}.webp`)} alt="" loading="lazy" decoding="async" width={96} height={54} />
              )}
              <div>
                <strong>{c.n}</strong>
                <small>
                  {c.c}
                  {c.s ? " · Standout (único)" : ""}
                  {c.l ? ` · ${c.l} lugares` : ""}
                </small>
              </div>
              <span className="garagem__nota" title="Nota para este uso (0 a 10)">
                {nota.toFixed(1)}
              </span>
            </div>
            <dl className="garagem__atr">
              {ATR.map((nome, k) => (
                <div key={nome}>
                  <dt>{nome}</dt>
                  <dd>
                    <span className="garagem__barra" aria-hidden>
                      <i className="garagem__fabrica" style={{ width: `${c.st[k] * 10}%` }} />
                      {tunar && <i className="garagem__tunado" style={{ width: `${at[k] * 10}%` }} />}
                    </span>
                    <span className="garagem__num">
                      {tunar && at[k] !== c.st[k] ? `${c.st[k]} → ${at[k]}` : at[k]}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="garagem__custo">
              {custo != null ? (
                <>
                  Total <b>{$(custo)}</b>: registro {$(c.r!)}
                  {tunar ? ` + tunagem ${$(tuning)}` : ""}
                </>
              ) : (
                <>Custo de registro ainda não publicado{tunar ? ` · tunagem ${$(tuning)}` : ""}</>
              )}
              {c.v && !bloqueado ? ` · vale ${$(c.v)} na venda` : ""}
            </p>
            <p className="garagem__onde">
              {c.p ? (
                <Link prefetch={false} className="chip chip-mini" href={`/?p=${c.p}`} onClick={() => evento("garagem_mapa", { id: c.id })}>
                  <MapPin size={13} aria-hidden /> Ver onde achar no mapa
                </Link>
              ) : c.a ? (
                <span>Região: {c.a} (sem ponto exato no mapa ainda)</span>
              ) : (
                <span>{c.s ? "Local ainda não confirmado por uma fonte." : "Modelo comum: sem ponto fixo no mapa."}</span>
              )}
              {tunar && c.e ? <span> · Tune numa oficina {c.e}</span> : null}
            </p>
          </li>
          </Fragment>
        ))}
      </ol>
      {!bloqueado && lista.length > qtd && (
        <button className="chip" onClick={() => setQtd(qtd + 10)}>
          Ver mais {Math.min(10, lista.length - qtd)}
        </button>
      )}
      <p className="dica">
        Atributos de 0 a 10. A barra clara é o carro de fábrica e a cheia é com a tunagem de desempenho no máximo. O custo da
        tunagem e os atributos tunados são estimativas do GTA Boss ({comTunagem} carros com esse dado), e o custo de registro vem
        do GTABase e do GTA Boss. Não conferimos os números no jogo. Carros que não dá para registrar ficam de fora, porque não
        ficam na sua garagem.
      </p>
    </div>
  );
}
