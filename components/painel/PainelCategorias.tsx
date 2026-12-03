"use client";

import { useRef, useState } from "react";
import type React from "react";
import { BedDouble, Check, ChevronDown, ChevronRight, DollarSign, Eye, EyeOff, MapPin, Star } from "lucide-react";
import { GRUPOS } from "@/lib/categorias";
import { tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { progresso } from "@/lib/progresso";
import { formatarNumero } from "@/lib/texto";
import type { CategoriaId } from "@/lib/tipos";
import { useIdioma, useT } from "@/lib/idioma";
import { IconeCategoria, ICONES } from "../IconeCategoria";

// ícones do trilho que não são de categoria
const EXTRA = { star: Star, "dollar-sign": DollarSign, "bed-double": BedDouble, "map-pin": MapPin } as const;
const iconeGrupo = (nome: string) => EXTRA[nome as keyof typeof EXTRA] ?? ICONES[nome] ?? MapPin;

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
  const t = useT();
  const idioma = useIdioma();
  // todos os grupos abertos por padrão; o jogador recolhe os que quiser
  const [fechados, setFechados] = useState<Set<string>>(new Set());
  const [atual, setAtual] = useState<string | null>(null);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const [listaAberta, setListaAberta] = useState<string | null>(null);

  const porCat = new Map<string, PontoCliente[]>();
  for (const p of pontos) {
    if (!porCat.has(p.categoria)) porCat.set(p.categoria, []);
    porCat.get(p.categoria)!.push(p);
  }
  const n = (id: string) => porCat.get(id)?.length ?? 0;
  const feitos = (id: string) => porCat.get(id)?.filter((p) => achados.has(p.id)).length ?? 0;

  const item = (p: PontoCliente) => (
    <li key={p.id} className="item-lista">
      <button
        className={`caixa ${achados.has(p.id) ? "marcada" : ""}`}
        onClick={() => progresso.definir(p.id, !achados.has(p.id))}
        aria-pressed={achados.has(p.id)}
        aria-label={t("Marcar {nome} como achado", { nome: tituloPonto(p, idioma) })}
      >
        {achados.has(p.id) && <Check size={14} strokeWidth={3} />}
      </button>
      <button className="item-nome" onClick={() => onSelecionarPonto(p.id)}>
        <b>{tituloPonto(p, idioma)}</b>
        <small>{[...new Set([p.bairro, p.regiao].filter(Boolean))].join(", ") || "Leonida"}</small>
      </button>
    </li>
  );

  const alternar = (ids: string[], ligar: boolean) => {
    const novo = new Set(ativas);
    ids.forEach((id) => (ligar ? novo.add(id) : novo.delete(id)));
    setAtivas(novo);
  };

  const visiveis = GRUPOS.filter((g) => g.categorias.some((c) => n(c.id) > 0));
  const irPara = (id: string) => {
    setAtual(id);
    setFechados((f) => {
      const novo = new Set(f);
      novo.delete(id);
      return novo;
    });
    requestAnimationFrame(() => refs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div className="painel-grupos">
      <nav className="trilho-grupos" aria-label={t("Ir para o grupo")}>
        {visiveis.map((g) => {
          const Icone = iconeGrupo(g.icone);
          return (
            <button
              key={g.id}
              className={atual === g.id ? "on" : ""}
              style={{ "--c": g.cor } as React.CSSProperties}
              onClick={() => irPara(g.id)}
              title={t(g.nome)}
              aria-label={t(g.nome)}
            >
              <Icone size={20} aria-hidden />
            </button>
          );
        })}
      </nav>
    <div className="grupos">
      {visiveis.map((g) => {
        const cats = g.categorias.filter((c) => n(c.id) > 0);
        const ids = cats.map((c) => c.id);
        const total = ids.reduce((s, id) => s + n(id), 0);
        const ligadas = ids.filter((id) => ativas.has(id)).length;
        const aberto = !fechados.has(g.id);
        return (
          <section
            key={g.id}
            ref={(el) => {
              refs.current[g.id] = el;
            }}
            className={`grupo ${aberto ? "aberto" : ""}`}
            style={{ "--c": g.cor } as React.CSSProperties}
          >
            <div className="grupo-topo">
              <button
                className="grupo-titulo"
                onClick={() =>
                  setFechados((f) => {
                    const novo = new Set(f);
                    if (novo.has(g.id)) novo.delete(g.id);
                    else novo.add(g.id);
                    return novo;
                  })
                }
                aria-expanded={aberto}
              >
                {aberto ? <ChevronDown size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
                <span>{t(g.nome)}</span>
                <small>{formatarNumero(total)}</small>
              </button>
              <button
                className="icone-btn grupo-olho"
                onClick={() => alternar(ids, ligadas === 0)}
                aria-pressed={ligadas > 0}
                aria-label={ligadas > 0 ? t("Esconder {grupo} do mapa", { grupo: t(g.nome) }) : t("Mostrar {grupo} no mapa", { grupo: t(g.nome) })}
                title={ligadas > 0 ? t("Esconder o grupo") : t("Mostrar o grupo")}
              >
                {ligadas > 0 ? <Eye size={18} /> : <EyeOff size={18} />}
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
                          <span className="cat-nome">{t(c.nome)}</span>
                          <span className="cat-num">
                            {formatarNumero(feitos(c.id))}/{formatarNumero(n(c.id))}
                          </span>
                        </button>
                        <button
                          className="icone-btn cat-lista-btn"
                          onClick={() => setListaAberta(listaVisivel ? null : c.id)}
                          aria-expanded={listaVisivel}
                          aria-label={t("Lista de {categoria}", { categoria: t(c.nome) })}
                        >
                          {listaVisivel ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </button>
                      </div>
                      {listaVisivel && (
                        <div className="cat-lista">
                          {c.oQueFazer && <p className="o-que-fazer">{t(c.oQueFazer)}</p>}
                          <div className="cat-lista-acoes">
                            <button className="chip chip-mini" onClick={() => setAtivas(new Set([c.id]))}>
                              {t("Só esta no mapa")}
                            </button>
                            {onRota && n(c.id) - feitos(c.id) >= 2 && n(c.id) - feitos(c.id) <= 300 && (
                              <button className="chip chip-mini" onClick={() => onRota(c.id)}>
                                {t("Rota pelos que faltam")}
                              </button>
                            )}
                            <small>
                              {t("{feitos} de {total}", { feitos: formatarNumero(feitos(c.id)), total: formatarNumero(n(c.id)) })}
                            </small>
                          </div>
                          {lista.some((p) => p.colecao) ? (
                            // Cartas: uma seção por coleção
                            agruparPorColecao(lista).map(([colecao, itens]) => (
                              <details key={colecao} className="colecao-grupo">
                                <summary>
                                  <ChevronRight size={16} aria-hidden className="colecao-grupo__seta" />
                                  <span className="colecao-grupo__rotulo">{t("Coleção")}</span>
                                  <b>{colecao}</b>
                                  <small>
                                    {itens.filter((p) => achados.has(p.id)).length}/{itens.length}
                                  </small>
                                </summary>
                                <ul>{itens.map(item)}</ul>
                              </details>
                            ))
                          ) : (
                          <ul>
                            {lista.slice(0, 300).map(item)}
                          </ul>
                          )}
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
    </div>
  );
}

/** Agrupa as cartas pela coleção (time, série), em ordem alfabética */
export function agruparPorColecao(lista: PontoCliente[]) {
  const m = new Map<string, PontoCliente[]>();
  for (const p of lista) {
    const c = p.colecao ?? "—";
    m.set(c, [...(m.get(c) ?? []), p]);
  }
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}
