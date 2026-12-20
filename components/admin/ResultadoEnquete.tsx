"use client";
import { useEffect, useState } from "react";
import { CONSOLES, PAGARIA, QUER, todasRespostas, type Resposta } from "@/lib/enquete";

function Barras({ titulo, total, itens }: { titulo: string; total: number; itens: { nome: string; n: number; extra?: string }[] }) {
  const max = Math.max(1, ...itens.map((i) => i.n));
  return (
    <section className="enq-res">
      <h3>{titulo} <small>({total} respostas)</small></h3>
      <ul>
        {itens.sort((a, b) => b.n - a.n).map((i) => (
          <li key={i.nome}>
            <span>{i.nome}{i.extra ? <small> · {i.extra}</small> : null}</span>
            <span className="enq-res__barra"><span style={{ width: `${(i.n / max) * 100}%` }} /></span>
            <b>{i.n}{total ? <small> ({Math.round((i.n / total) * 100)}%)</small> : null}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ResultadoEnquete() {
  const [r, setR] = useState<Resposta[] | null>(null);
  useEffect(() => {
    todasRespostas().then(setR);
  }, []);
  if (!r) return <p>Carregando…</p>;
  const conta = (f: (x: Resposta) => boolean) => r.filter(f).length;
  const comConsole = r.filter((x) => x.console);
  const comPagaria = r.filter((x) => x.pagaria?.length);
  const comQuer = r.filter((x) => x.quer);
  const ideias = r.filter((x) => x.outro);
  return (
    <div>
      <p>{r.length} pessoas começaram · {comQuer.length} terminaram as 3 perguntas.</p>
      <Barras titulo="Onde joga" total={comConsole.length} itens={CONSOLES.map((c) => ({ nome: c.nome, n: conta((x) => x.console === c.id) }))} />
      <Barras titulo="O que faria pagar o Passe (até 3 por pessoa)" total={comPagaria.length} itens={PAGARIA.map((p) => ({ nome: p.nome, n: conta((x) => x.pagaria?.includes(p.id)) }))} />
      <Barras titulo="O que mais quer ver" total={comQuer.length} itens={QUER.map((q) => ({ nome: q.nome, n: conta((x) => x.quer === q.id), extra: q.link ? "já existe" : "novo" }))} />
      <section className="enq-res">
        <h3>Ideias escritas <small>({ideias.length})</small></h3>
        {ideias.length ? (
          <ul className="enq-ideias">{ideias.map((x, i) => <li key={i}>{x.outro}</li>)}</ul>
        ) : (
          <p>Nenhuma ainda.</p>
        )}
      </section>
    </div>
  );
}
