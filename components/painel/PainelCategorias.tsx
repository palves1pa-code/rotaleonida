"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { GRUPOS } from "@/lib/categorias";
import { tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { progresso } from "@/lib/progresso";
import { formatarNumero } from "@/lib/texto";
import type { CategoriaId } from "@/lib/tipos";
import { IconeCategoria } from "../IconeCategoria";

interface Props {
  pontos: PontoCliente[];
  ativas: Set<CategoriaId>;
  setAtivas(a: Set<CategoriaId>): void;
  achados: ReadonlySet<string>;
  onSelecionarPonto(id: string): void;
  /** Traça a rota pelos pontos que faltam desta categoria */
  onRota?(categoriaId: string): void;
}

export function PainelCategorias({ pontos, ativas, setAtivas, achados, onSelecionarPonto, onRota }: Props) {
  const [grupoAberto, setGrupoAberto] = useState<string | null>(null);
  const [listaAberta, setListaAberta] = useState<string | null>(null);

  const porCat = new Map<string, PontoCliente[]>();
  for (const p of pontos) {
    if (!porCat.has(p.categoria)) porCat.set(p.categoria, []);
    porCat.get(p.categoria)!.push(p);
  }
  const n = (id: string) => porCat.get(id)?.length ?? 0;
  const feitos = (id: string) => porCat.get(id)?.filter((p) => achados.has(p.id)).length ?? 0;

  const alternar = (ids: string[], ligar: boolean) => {
    const novo = new Set(ativas);
    ids.forEach((id) => (ligar ? novo.add(id) : novo.delete(id)));
    setAtivas(novo);
  };

  return (
    <div className="grupos">
      {GRUPOS.map((g) => {
        const cats = g.categorias.filter((c) => n(c.id) > 0);
        if (!cats.length) return null;
        const ids = cats.map((c) => c.id);
        const total = ids.reduce((s, id) => s + n(id), 0);
        const ligadas = ids.filter((id) => ativas.has(id)).length;
        const aberto = grupoAberto === g.id;
        return (
          <section key={g.id} className={`grupo ${aberto ? "aberto" : ""}`}>
            <div className="grupo-topo">
              <button className="grupo-titulo" onClick={() => setGrupoAberto(aberto ? null : g.id)} aria-expanded={aberto}>
                {aberto ? <ChevronDown size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
                <span>{g.nome}</span>
                <small>
                  {ligadas < ids.length ? `${ligadas}/${ids.length} · ` : ""}
                  {formatarNumero(total)}
                </small>
              </button>
              <button className="chip chip-mini" onClick={() => setAtivas(new Set(ids))} title={`Mostrar só ${g.nome}`}>
                só este
              </button>
            </div>
            {aberto && (
              <ul>
                {cats.map((c) => {
                  const lista = (porCat.get(c.id) ?? []).slice().sort((a, b) => Number(!!b.nome) - Number(!!a.nome) || (a.nome ?? "").localeCompare(b.nome ?? ""));
                  const listaVisivel = listaAberta === c.id;
                  return (
                    <li key={c.id}>
                      <div className={`cat ${ativas.has(c.id) ? "ativa" : ""}`}>
                        <button className="cat-alternar" onClick={() => alternar([c.id], !ativas.has(c.id))} aria-pressed={ativas.has(c.id)}>
                          <IconeCategoria id={c.id} />
                          <span className="cat-nome">{c.nome}</span>
                          <span className="cat-num">
                            {feitos(c.id) > 0 && <>{formatarNumero(feitos(c.id))}/</>}
                            {formatarNumero(n(c.id))}
                          </span>
                        </button>
                        <button
                          className="icone-btn cat-lista-btn"
                          onClick={() => setListaAberta(listaVisivel ? null : c.id)}
                          aria-expanded={listaVisivel}
                          aria-label={`Lista de ${c.nome}`}
                        >
                          {listaVisivel ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </button>
                      </div>
                      {listaVisivel && (
                        <div className="cat-lista">
                          {c.oQueFazer && <p className="o-que-fazer">{c.oQueFazer}</p>}
                          <div className="cat-lista-acoes">
                            <button className="chip chip-mini" onClick={() => setAtivas(new Set([c.id]))}>
                              Só esta no mapa
                            </button>
                            {onRota && n(c.id) - feitos(c.id) >= 2 && n(c.id) - feitos(c.id) <= 300 && (
                              <button className="chip chip-mini" onClick={() => onRota(c.id)}>
                                Rota pelos que faltam
                              </button>
                            )}
                            <small>
                              {formatarNumero(feitos(c.id))} de {formatarNumero(n(c.id))}
                            </small>
                          </div>
                          <ul>
                            {lista.slice(0, 300).map((p) => (
                              <li key={p.id} className="item-lista">
                                <button
                                  className={`caixa ${achados.has(p.id) ? "marcada" : ""}`}
                                  onClick={() => progresso.definir(p.id, !achados.has(p.id))}
                                  aria-pressed={achados.has(p.id)}
                                  aria-label={`Marcar ${tituloPonto(p)} como achado`}
                                >
                                  {achados.has(p.id) && <Check size={14} strokeWidth={3} />}
                                </button>
                                <button className="item-nome" onClick={() => onSelecionarPonto(p.id)}>
                                  <b>{tituloPonto(p)}</b>
                                  <small>{[p.bairro, p.regiao].filter(Boolean).join(", ") || "Leonida"}</small>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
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
