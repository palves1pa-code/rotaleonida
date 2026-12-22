"use client";
// Calculadora: quanto falta para comprar algo e um plano variado para juntar o dinheiro
// (corridas, drones, assaltos, carros raros, SCOOP), em ordem de caminho, com os colecionáveis que ficam perto.
// Grátis: quanto falta e as 2 primeiras paradas. Passe: o plano inteiro e a rota no mapa.
import Link from "next/link";
import { useMemo, useState } from "react";
import { Calculator, Car, Flag, Lock, MapPin, Package, Plane, Route, Sparkles, Store } from "lucide-react";
import type { Alvo, Fonte, TipoFonte } from "@/lib/servidor/calculadora";
import { passe, useBloqueado } from "@/lib/passe";
import { useAchados } from "@/lib/progresso";
import { formatarNumero } from "@/lib/texto";
import { evento } from "@/lib/eventos";

const $ = (n: number) => `$${formatarNumero(n)}`;
const num = (s: string) => Number(s.replace(/\D/g, "")) || 0;
const MAX_PARADAS = 25;

const PLURAL: Record<TipoFonte, string> = {
  corrida: "corridas de rua",
  drone: "corridas de drone",
  loja: "assaltos a loja",
  carro: "carros raros",
  scoop: "containers SCOOP",
};
const TIPO: Record<TipoFonte, { nome: string; como: string; Icone: typeof Car; legal: boolean }> = {
  corrida: { nome: "Corrida de rua", como: "Vença a corrida", Icone: Flag, legal: true },
  drone: { nome: "Corrida de drone", como: "Complete o percurso", Icone: Plane, legal: true },
  loja: { nome: "Assalto a loja", como: "Assalte o caixa", Icone: Store, legal: false },
  carro: { nome: "Carro raro", como: "Pegue e venda", Icone: Car, legal: false },
  scoop: { nome: "Container SCOOP", como: "Abra e venda o que tiver dentro", Icone: Package, legal: false },
};
const ESTILOS = [
  { id: "variado", nome: "Variado", desc: "Um pouco de tudo, para não cansar" },
  { id: "limpo", nome: "Sem crime", desc: "Só corridas e drones" },
  { id: "crime", nome: "Vida de crime", desc: "Assaltos, carros e SCOOP" },
  { id: "rapido", nome: "Menos paradas", desc: "Só o que mais rende" },
] as const;
type Estilo = (typeof ESTILOS)[number]["id"];

/** Ordena as paradas pelo caminho: sempre a mais perto da anterior, começando pela região escolhida */
function emCaminho(l: Fonte[], regiao: string) {
  if (l.length < 3) return l;
  const resto = [...l];
  const inicio = resto.findIndex((f) => f.regiao === regiao);
  const out = [resto.splice(inicio >= 0 ? inicio : 0, 1)[0]];
  while (resto.length) {
    const u = out[out.length - 1];
    let k = 0;
    resto.forEach((f, i) => {
      if (Math.hypot(f.x - u.x, f.y - u.y) < Math.hypot(resto[k].x - u.x, resto[k].y - u.y)) k = i;
    });
    out.push(resto.splice(k, 1)[0]);
  }
  return out;
}

export function Calculadora({ alvos, fontes }: { alvos: Alvo[]; fontes: Fonte[] }) {
  const bloqueado = useBloqueado();
  const achados = useAchados();
  const [alvoId, setAlvoId] = useState("");
  const [outro, setOutro] = useState("");
  const [tenho, setTenho] = useState("");
  const [estilo, setEstilo] = useState<Estilo>("variado");
  const [regiao, setRegiao] = useState("");
  const alvo = alvos.find((a) => a.id === alvoId);
  const preco = alvo ? alvo.preco : num(outro);
  const falta = Math.max(0, preco - num(tenho));
  const regioes = useMemo(() => [...new Set(fontes.map((f) => f.regiao).filter((r): r is string => !!r))].sort(), [fontes]);

  const plano = useMemo(() => {
    if (!falta) return [];
    const livres = fontes.filter((f) => !achados.has(f.id));
    const pode = (f: Fonte) => (estilo === "limpo" ? TIPO[f.tipo].legal : estilo === "crime" ? !TIPO[f.tipo].legal : true);
    // perto de onde a pessoa está vem primeiro, dentro de cada tipo
    const perto = (a: Fonte, b: Fonte) => Number(b.regiao === regiao) - Number(a.regiao === regiao);
    const out: Fonte[] = [];
    let soma = 0;
    if (estilo === "rapido") {
      for (const f of livres) {
        if (soma >= falta || out.length >= MAX_PARADAS) break;
        out.push(f);
        soma += f.valor;
      }
    } else {
      // uma de cada tipo por rodada (a que mais rende), até fechar a conta
      const filas = new Map<TipoFonte, Fonte[]>();
      for (const f of livres.filter(pode).sort((a, b) => perto(a, b) || b.valor - a.valor)) filas.set(f.tipo, [...(filas.get(f.tipo) ?? []), f]);
      // nenhum tipo passa de 40% da meta (a não ser a 1ª parada dele), para o plano não virar só roubo de carro
      const teto = falta * 0.4;
      const porTipo = new Map<TipoFonte, number>();
      const cabe = (f: Fonte) => !porTipo.get(f.tipo) || (porTipo.get(f.tipo) ?? 0) + f.valor <= teto;
      const rodada = (livre: boolean) => {
        let pos = false;
        for (const q of [...filas.values()].sort((a, b) => (b[0]?.valor ?? 0) - (a[0]?.valor ?? 0))) {
          const k = livre ? 0 : q.findIndex(cabe);
          if (k < 0 || !q[k]) continue;
          const [f] = q.splice(k, 1);
          out.push(f);
          soma += f.valor;
          porTipo.set(f.tipo, (porTipo.get(f.tipo) ?? 0) + f.valor);
          pos = true;
          if (soma >= falta || out.length >= MAX_PARADAS) break;
        }
        return pos;
      };
      while (soma < falta && out.length < MAX_PARADAS && rodada(false));
      // se o teto travou e ainda falta, completa com o que sobrou
      while (soma < falta && out.length < MAX_PARADAS && rodada(true));
    }
    return emCaminho(out, regiao);
  }, [falta, fontes, achados, estilo, regiao]);

  const somaPlano = plano.reduce((s, f) => s + f.valor, 0);
  const mix = useMemo(() => {
    const m = new Map<TipoFonte, number>();
    plano.forEach((f) => m.set(f.tipo, (m.get(f.tipo) ?? 0) + 1));
    return [...m.entries()];
  }, [plano]);
  // colecionáveis perto das paradas que a pessoa ainda não pegou
  const extras = useMemo(() => {
    const vistos = new Map<string, string>();
    plano.forEach((f) =>
      f.perto.forEach(([, , l]) =>
        l.forEach((s) => {
          const [id, slug] = s.split("|");
          if (!achados.has(id)) vistos.set(id, slug);
        }),
      ),
    );
    return [...vistos.values()];
  }, [plano, achados]);
  const [comExtras, setComExtras] = useState(true);
  const slugs = [...plano.map((f) => f.slug), ...(comExtras ? extras : [])];
  const rota = `/?rota=${slugs.join(",")}&titulo=${encodeURIComponent(`Juntar ${$(falta)}`)}`;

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
        <label>
          <span>Estou em</span>
          <select value={regiao} onChange={(e) => setRegiao(e.target.value)}>
            <option value="">Qualquer lugar</option>
            {regioes.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="calc-estilos" role="group" aria-label="Como quer juntar">
        {ESTILOS.map((e) => (
          <button
            key={e.id}
            className="chip"
            aria-pressed={estilo === e.id}
            onClick={() => {
              setEstilo(e.id);
              evento("calculadora_estilo", { estilo: e.id });
            }}
          >
            <b>{e.nome}</b>
            <small>{e.desc}</small>
          </button>
        ))}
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
          <h2>Plano para juntar</h2>
          <p className="calc-mix">
            {mix.map(([t, n]) => {
              const I = TIPO[t].Icone;
              return (
                <span key={t}>
                  <I size={14} aria-hidden /> {n} {n === 1 ? TIPO[t].nome.toLowerCase().replace("scoop", "SCOOP") : PLURAL[t]}
                </span>
              );
            })}
            {extras.length > 0 && (
              <span>
                <Sparkles size={14} aria-hidden /> {extras.length} colecionáveis pelo caminho
              </span>
            )}
          </p>
          <ol className="calc-plano">
            {plano.map((f, k) => {
              const fechado = bloqueado && k > 1;
              const I = TIPO[f.tipo].Icone;
              return (
                <li key={f.id} className={fechado ? "plano-borrado" : undefined} aria-hidden={fechado || undefined}>
                  <I size={18} aria-hidden className="calc-icone" />
                  <span>
                    <b>{fechado ? "•••••• ••••" : f.nome}</b>
                    <small>
                      {TIPO[f.tipo].nome} · {TIPO[f.tipo].como}
                      {f.regiao ? ` · ${f.regiao}` : ""}
                    </small>
                    {f.perto.length > 0 && !fechado && (
                      <small className="calc-perto">
                        Perto: {f.perto.slice(0, 3).map(([n, q]) => `${q} ${n.toLowerCase()}`).join(", ")}
                      </small>
                    )}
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
            {somaPlano < falta ? `: ainda faltariam ${$(falta - somaPlano)} (acabaram as fontes com valor conhecido neste estilo)` : ""}. Em ordem
            de caminho, pulando o que você já marcou no mapa. Valores citados pelas fontes; faixas contam pelo menor valor.
          </p>
          {bloqueado ? (
            <button className="chip chip-passe" onClick={() => passe.abrir("plano")}>
              <Lock size={13} strokeWidth={2.5} aria-hidden /> Ver o plano completo e a rota
              <span className="passe-mini">Passe</span>
            </button>
          ) : (
            <div className="calc-acoes">
              {extras.length > 0 && (
                <label className="calc-extras">
                  <input type="checkbox" checked={comExtras} onChange={(e) => setComExtras(e.target.checked)} /> Incluir os {extras.length}{" "}
                  colecionáveis do caminho
                </label>
              )}
              <Link prefetch={false} className="btn btn-principal" href={rota}>
                <Route size={16} aria-hidden /> Fazer esta rota no mapa
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
