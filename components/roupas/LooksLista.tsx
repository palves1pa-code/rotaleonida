"use client";
import { useState } from "react";
import { formatarNumero } from "@/lib/texto";
import { BotaoLook } from "./BotaoLook";
import { midia } from "@/lib/site";

export type LookCartao = {
  id: string;
  nome: string;
  quem: "J" | "L";
  filme: boolean;
  inspirado: string;
  emoji: string;
  descricao: string;
  slugs: string[];
  fotos: string[];
  total: number;
};

const FILTROS = [
  { id: "todos", nome: "Todos" },
  { id: "J", nome: "Jason" },
  { id: "L", nome: "Lucia" },
  { id: "filme", nome: "De filme" },
  { id: "ocasiao", nome: "Por ocasião" },
] as const;

export function LooksLista({ looks, naPaginaOutfit }: { looks: LookCartao[]; naPaginaOutfit: boolean }) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]["id"]>("todos");
  const lista = looks.filter((l) =>
    filtro === "todos" ? true : filtro === "filme" ? l.filme : filtro === "ocasiao" ? !l.filme : l.quem === filtro,
  );
  return (
    <>
      <div className="filtros looks-filme__filtros" role="group" aria-label="Filtrar looks">
        {FILTROS.map((f) => (
          <button key={f.id} type="button" className="chip chip-mini" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
            {f.nome}
          </button>
        ))}
      </div>
      <ul className="looks-filme__lista">
        {lista.map((l) => (
          <li key={l.id} className="look-card">
            <span className="look-card__fotos" aria-hidden>
              {l.fotos.map((f) => (
                <img key={f} src={midia(`/pecas/g/${f}.webp`)} alt="" width={56} height={56} loading="lazy" decoding="async" />
              ))}
            </span>
            <small className="look-card__filme">
              {l.emoji} {l.quem === "J" ? "Jason" : "Lucia"} · {l.filme ? `Inspirado em ${l.inspirado}` : l.inspirado}
            </small>
            <b className="look-card__nome">{l.nome}</b>
            <span className="look-card__desc">{l.descricao}</span>
            <span className="look-card__meta">
              <span>{l.slugs.length} peças</span>
              <span className="peca-preco">${formatarNumero(l.total)}</span>
            </span>
            <BotaoLook nome={l.nome} pecas={l.slugs} naPaginaOutfit={naPaginaOutfit} />
          </li>
        ))}
      </ul>
    </>
  );
}
