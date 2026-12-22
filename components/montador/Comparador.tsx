"use client";
// Comparador lado a lado (carros na Oficina, armas no Armeiro): atributos reais do GTATracker, valor e onde achar.
import Link from "next/link";
import { useMemo, useState } from "react";
import { Car, Lock, MapPin, Trophy } from "lucide-react";
import { passe, useBloqueado } from "@/lib/passe";
import { SilhuetaArma } from "@/components/arsenal/SilhuetaArma";
import type { Atributo, Base } from "@/lib/montador";
import { evento } from "@/lib/eventos";
import { formatarNumero } from "@/lib/texto";

const CORES = ["#FFC145", "#FF8FB4", "#5FD4D0"];
const dez = (n: number) => (n / 10).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

interface Props {
  bases: Base[];
  atributos: Atributo[];
  /** "carro" ou "arma": textos e ícones */
  tipo: "carro" | "arma";
  fonte: string;
}

function Miniatura({ base }: { base: Base }) {
  if (base.foto) return <img className="comparador__foto" src={base.foto} alt={base.nome} width={320} height={180} loading="lazy" />;
  return (
    <span className="comparador__foto comparador__foto--icone" aria-hidden>
      {base.icone === "carro" ? <Car size={44} strokeWidth={1.5} /> : <SilhuetaArma tipo={base.icone ?? ""} largura={150} />}
    </span>
  );
}

export function Comparador({ bases: todas, atributos, tipo, fonte }: Props) {
  // só entra quem tem pelo menos um atributo publicado: não dá para comparar sem dado
  const bases = useMemo(() => todas.filter((b) => Object.values(b.stats).some((v) => v > 0)), [todas]);
  const [ids, setIds] = useState<string[]>([bases[0]?.id, bases[1]?.id].filter(Boolean) as string[]);
  const escolhidos = useMemo(() => ids.map((id) => bases.find((b) => b.id === id)).filter((b): b is Base => !!b), [ids, bases]);
  const trocar = (k: number, id: string) => {
    evento("comparador_escolha", { tipo });
    setIds((atual) => {
      const novo = [...atual];
      if (!id) novo.splice(k, 1);
      else novo[k] = id;
      return novo;
    });
  };
  // Sem o Passe: o 1º escolhido fica aberto; os outros e o veredito ficam borrados (como nos rankings)
  const bloqueado = useBloqueado();
  const fechado = (k: number) => bloqueado && k > 0;
  const soma = (b: Base) => atributos.reduce((s, a) => s + (b.stats[a.id] ?? 0), 0);
  const melhorGeral = escolhidos.length > 1 ? [...escolhidos].sort((a, b) => soma(b) - soma(a))[0] : null;
  const nomeTipo = tipo === "carro" ? "Carro" : "Arma";
  const vagas = Math.min(ids.length + 1, 3);
  // com muitas opções (Oficina), a lista é agrupada por classe
  const porGrupo = useMemo(() => {
    if (!bases.some((b) => b.grupo)) return null;
    const m = new Map<string, Base[]>();
    bases.forEach((b) => {
      const g = b.grupo ?? "Outros";
      m.set(g, [...(m.get(g) ?? []), b]);
    });
    return [...m.entries()].map(([g, lista]) => [g, [...lista].sort((a, b) => a.nome.localeCompare(b.nome))] as const);
  }, [bases]);
  const opcao = (b: Base, k: number) => (
    <option key={b.id} value={b.id} disabled={ids.includes(b.id) && ids[k] !== b.id}>
      {b.standout ? `★ ${b.nome}` : b.nome}
    </option>
  );

  return (
    <section className="comparador" aria-labelledby="comparador-titulo">
      <div className="looks-filme__topo">
        <h2 id="comparador-titulo">{tipo === "carro" ? "Comparar carros" : "Comparar armas"}</h2>
        <p>
          Escolha até 3 {tipo === "carro" ? "veículos" : "armas"} e veja os atributos lado a lado, de 0 a 10. Dados do {fonte}, ainda não
          conferidos por nós.{porGrupo && " ★ = Standout (versão única de um modelo)."}
        </p>
      </div>
      <div className="comparador__seletores">
        {Array.from({ length: vagas }, (_, k) => (
          <label key={k} className="comparador__seletor" style={{ borderColor: CORES[k] }}>
            <span style={{ color: CORES[k] }}>{k + 1}º</span>
            <select value={ids[k] ?? ""} onChange={(e) => trocar(k, e.target.value)} aria-label={`${nomeTipo} ${k + 1}`}>
              {(k === ids.length || k >= 2) && <option value="">{k === ids.length ? "+ adicionar" : "Remover"}</option>}
              {porGrupo
                ? porGrupo.map(([g, lista]) => (
                    <optgroup key={g} label={g}>
                      {lista.map((b) => opcao(b, k))}
                    </optgroup>
                  ))
                : bases.map((b) => opcao(b, k))}
            </select>
          </label>
        ))}
      </div>

      <div className="comparador__colunas" style={{ gridTemplateColumns: `repeat(${escolhidos.length}, minmax(0, 1fr))` }}>
        {escolhidos.map((b, k) => (
          <div key={b.id} className="comparador__coluna" style={{ borderTopColor: CORES[k] }}>
            <Miniatura base={b} />
            <b className="comparador__nome">
              {b.nome} {!bloqueado && melhorGeral?.id === b.id && <Trophy size={14} aria-label="Melhor no geral" className="comparador__trofeu" />}
            </b>
            <small className={fechado(k) || (bloqueado && b.precoRotulo === "Vale na venda") ? "plano-borrado" : undefined}>
              {(fechado(k) || (bloqueado && b.precoRotulo === "Vale na venda")) && b.preco != null
                ? `${b.precoRotulo}: $••.•••`
                : b.preco != null
                ? `${b.precoRotulo}: $${formatarNumero(b.preco)}`
                : /confirmar/i.test(b.precoRotulo)
                  ? b.precoRotulo
                  : `${b.precoRotulo}: —`}
            </small>
            {b.slug ? (
              <Link prefetch={false} className="chip chip-mini" href={`/?p=${b.slug}`} title={b.onde ?? undefined}>
                <MapPin size={12} aria-hidden /> Ver no mapa
              </Link>
            ) : (
              b.onde && <small>{b.onde}</small>
            )}
          </div>
        ))}
      </div>

      <ul className="comparador__stats">
        {atributos.map((a) => {
          const valores = escolhidos.map((b) => b.stats[a.id] ?? 0);
          const max = Math.max(...valores);
          const unico = valores.filter((x) => x === max).length === 1;
          return (
            <li key={a.id}>
              <span className="comparador__atributo">{a.nome}</span>
              {escolhidos.map((b, k) => {
                const v = valores[k];
                return (
                  <span key={b.id} className={`comparador__linha ${fechado(k) ? "plano-borrado" : ""}`} aria-hidden={fechado(k) || undefined}>
                    <span className="montador-barra">
                      <i style={{ width: `${fechado(k) ? 50 : v}%`, background: CORES[k] }} />
                    </span>
                    <b className={!bloqueado && escolhidos.length > 1 && unico && v === max ? "comparador__vence" : ""}>
                      {fechado(k) ? "•,•" : v ? dez(v) : "—"}
                    </b>
                  </span>
                );
              })}
            </li>
          );
        })}
      </ul>
      {bloqueado && escolhidos.length > 1 && (
        <button className="chip chip-passe" onClick={() => passe.abrir("comparar")}>
          <Lock size={13} strokeWidth={2.5} aria-hidden /> Ver a comparação completa e quem vence
          <span className="passe-mini">Passe</span>
        </button>
      )}
      {!bloqueado && melhorGeral && (
        <p className="dica">
          <Trophy size={14} aria-hidden /> No geral (soma dos atributos), o melhor é <b>{melhorGeral.nome}</b>.
        </p>
      )}
    </section>
  );
}
