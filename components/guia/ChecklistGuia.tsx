"use client";
// Checklist de um guia: marca como achado (mesmo progresso do mapa) e abre o ponto no mapa.
import { useState } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { progresso, useAchados } from "@/lib/progresso";
import type { SecaoGuia } from "@/lib/guias";

const PT = {
  achados: (f: number, t: number, pct: number) => `${f} de ${t} achados · ${pct}%`,
  esconder: "Esconder os que já achei",
  tudo: "Tudo achado aqui.",
  mapa: "Ver no mapa",
  sufixoMapa: "",
};
const EN: typeof PT = {
  achados: (f, t, pct) => `${f} of ${t} found · ${pct}%`,
  esconder: "Hide the ones I found",
  tudo: "All found here.",
  mapa: "Show on map",
  sufixoMapa: "&lang=en",
};

export function ChecklistGuia({ secoes, total, idioma = "pt" }: { secoes: SecaoGuia[]; total: number; idioma?: "pt" | "en" }) {
  const tx = idioma === "en" ? EN : PT;
  const achados = useAchados();
  const [esconder, setEsconder] = useState(false);
  const feitos = secoes.reduce((n, s) => n + s.itens.filter((i) => achados.has(i.id)).length, 0);
  const pct = total ? Math.round((feitos / total) * 100) : 0;
  return (
    <div className="guia">
      <div className="guia-progresso">
        <p>
          <b>{tx.achados(feitos, total, pct)}</b>
        </p>
        <div className="rl-progress">
          <div className="rl-progress__bar" style={{ width: `${pct}%` }} />
        </div>
        <label className="guia-esconder">
          <input type="checkbox" checked={esconder} onChange={(e) => setEsconder(e.target.checked)} /> {tx.esconder}
        </label>
      </div>
      {secoes.map((s) => {
        const ok = s.itens.filter((i) => achados.has(i.id)).length;
        const itens = esconder ? s.itens.filter((i) => !achados.has(i.id)) : s.itens;
        return (
          <section key={s.titulo} className="guia-secao">
            <h2>
              {s.titulo} <small>{ok}/{s.itens.length}</small>
            </h2>
            {itens.length === 0 ? (
              <p className="dica">{tx.tudo}</p>
            ) : (
              <ul className="guia-lista">
                {itens.map((i) => {
                  const feito = achados.has(i.id);
                  return (
                    <li key={i.id} className={feito ? "feito" : ""}>
                      <label className="guia-item">
                        <input type="checkbox" checked={feito} onChange={() => progresso.definir(i.id, !feito)} />
                        <span>
                          <b>{i.url ? <Link prefetch={false} href={i.url}>{i.nome}</Link> : i.nome}</b>
                          <small>{i.local}</small>
                          {i.onde && <span className="guia-onde">{i.onde}</span>}
                          {i.detalhe && <span className="guia-detalhe">{i.detalhe}</span>}
                        </span>
                      </label>
                      <Link prefetch={false} className="chip chip-mini guia-mapa" href={`/?p=${i.slug}${tx.sufixoMapa}`}>
                        <MapPin size={14} aria-hidden /> {tx.mapa}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
