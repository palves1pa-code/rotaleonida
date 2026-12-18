"use client";
// Catálogo de veículos de Leonida: modelos base e Standouts (versões únicas), com classe, conjunto,
// valor de venda, custo de registro e região. Os que estão no nosso mapa ganham o botão "Ver no mapa";
// os demais ainda não têm local exato confirmado por uma fonte que possamos usar.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MapPin, Search, Star } from "lucide-react";
import { urlDados } from "@/lib/versao";
import { formatarNumero } from "@/lib/texto";
import { urlFotoVeiculo } from "@/lib/fotoVeiculo";

/** formato de public/data/veiculos.json (gerado por scripts/importar-veiculos.mjs) */
export interface VeiculoCatalogo {
  id: string;
  n: string; // nome
  f?: string; // fabricante
  c: string; // classe (em português)
  s?: 1; // Standout
  cj?: string; // conjunto de Standout
  m?: string; // modelo base (Standouts)
  v?: number; // valor de venda (roubado)
  r?: number; // custo de registro
  rg?: 0; // não dá para registrar
  a?: string; // região/bairro onde fica (Standouts)
  p?: string; // slug do ponto no nosso mapa
  w?: 1; // aparece na missão da lista de pedidos do Randy
  i?: string; // carro real que inspirou
  l?: number; // lugares
  t?: string; // tração
}

const POR_PAGINA = 24;
const $ = (n: number) => `$${formatarNumero(n)}`;
const sem = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function CatalogoVeiculos() {
  const [lista, setLista] = useState<VeiculoCatalogo[] | null>(null);
  const [tipo, setTipo] = useState<"" | "base" | "standout">("");
  const [classe, setClasse] = useState("");
  const [conjunto, setConjunto] = useState("");
  const [busca, setBusca] = useState("");
  const [qtd, setQtd] = useState(POR_PAGINA);

  useEffect(() => {
    let vivo = true;
    fetch(urlDados("veiculos.json"))
      .then((r) => (r.ok ? r.json() : { veiculos: [] }))
      .then((d: { veiculos: VeiculoCatalogo[] }) => vivo && setLista(d.veiculos))
      .catch(() => vivo && setLista([]));
    return () => {
      vivo = false;
    };
  }, []);

  const classes = useMemo(() => [...new Set((lista ?? []).map((v) => v.c))].sort((a, b) => a.localeCompare(b)), [lista]);
  const conjuntos = useMemo(
    () => [...new Set((lista ?? []).filter((v) => v.cj).map((v) => v.cj as string))].sort((a, b) => a.localeCompare(b)),
    [lista],
  );
  const filtrados = useMemo(() => {
    const q = sem(busca.trim());
    return (lista ?? []).filter(
      (v) =>
        (!tipo || (tipo === "standout" ? v.s : !v.s)) &&
        (!classe || v.c === classe) &&
        (!conjunto || v.cj === conjunto) &&
        (!q || sem(`${v.f ?? ""} ${v.n} ${v.m ?? ""} ${v.i ?? ""}`).includes(q)),
    );
  }, [lista, tipo, classe, conjunto, busca]);
  useEffect(() => setQtd(POR_PAGINA), [tipo, classe, conjunto, busca]);

  const total = lista?.length ?? 0;
  const nStandout = lista?.filter((v) => v.s).length ?? 0;
  const noMapa = lista?.filter((v) => v.s && v.p).length ?? 0;

  return (
    <section className="catalogo-veiculos" aria-labelledby="catalogo-veiculos-titulo">
      <div className="looks-filme__topo">
        <h2 id="catalogo-veiculos-titulo">Catálogo de veículos</h2>
        <p>
          {lista
            ? `${total} veículos: ${total - nStandout} modelos e ${nStandout} Standouts (versões únicas, cada uma num lugar fixo). ${noMapa} Standouts já estão no nosso mapa; os outros mostram só a região até termos o ponto exato.`
            : "Carregando o catálogo…"}
        </p>
      </div>
      <div className="catalogo-veiculos__filtros">
        <label className="busca">
          <Search size={16} aria-hidden />
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar modelo, marca ou carro real" aria-label="Buscar veículo" />
        </label>
        <div className="filtro-tipos" role="group" aria-label="Tipo">
          {(
            [
              ["", "Todos"],
              ["base", "Modelos"],
              ["standout", "Standouts"],
            ] as const
          ).map(([id, rotulo]) => (
            <button key={id} className="chip chip-mini" aria-pressed={tipo === id} onClick={() => setTipo(id)}>
              {rotulo}
            </button>
          ))}
        </div>
        <div className="catalogo-veiculos__selects">
          <select value={classe} onChange={(e) => setClasse(e.target.value)} aria-label="Classe">
            <option value="">Todas as classes</option>
            {classes.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select value={conjunto} onChange={(e) => setConjunto(e.target.value)} aria-label="Conjunto de Standout">
            <option value="">Todos os conjuntos</option>
            {conjuntos.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      {lista && <p className="dica">{filtrados.length === total ? `${total} veículos` : `${filtrados.length} de ${total}`}</p>}
      <ul className="catalogo-veiculos__lista">
        {filtrados.slice(0, qtd).map((v) => (
          <li key={v.id} className="catalogo-veiculos__item">
            {urlFotoVeiculo(v.id) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="catalogo-veiculos__foto" src={urlFotoVeiculo(v.id)!} alt="" loading="lazy" decoding="async" width={320} height={180} />
            )}
            <b>
              {v.s && <Star size={12} aria-label="Standout" className="montador-base__estrela" />}
              {v.f && !v.n.startsWith(v.f) ? `${v.f} ` : ""}
              {v.n}
            </b>
            <small>
              {[v.c, v.cj && `conjunto ${v.cj}`, v.m && v.s && `versão do ${v.m}`, v.l && `${v.l} ${v.l === 1 ? "lugar" : "lugares"}`, v.t]
                .filter(Boolean)
                .join(" · ")}
            </small>
            {v.i && <small>Inspirado em: {v.i}</small>}
            {v.w && <small>Aparece na lista de pedidos do Randy (missão do capítulo 3)</small>}
            {(v.v != null || v.r != null || v.rg === 0) && (
              <small className="catalogo-veiculos__valores">
                {v.v != null && (
                  <span>
                    Venda <b>{$(v.v)}</b>
                  </span>
                )}
                {v.r != null ? (
                  <span>
                    Registro <b>{$(v.r)}</b>
                  </span>
                ) : (
                  v.rg === 0 && <span>Não dá para registrar</span>
                )}
              </small>
            )}
            {v.p ? (
              <Link prefetch={false} className="chip chip-mini" href={`/?p=${v.p}`}>
                <MapPin size={12} aria-hidden /> Ver no mapa
              </Link>
            ) : (
              v.a && (
                <small className="catalogo-veiculos__regiao">
                  <MapPin size={12} aria-hidden /> {v.a} <i>(sem ponto exato no mapa)</i>
                </small>
              )
            )}
          </li>
        ))}
      </ul>
      {filtrados.length > qtd && (
        <button className="btn" onClick={() => setQtd((n) => n + POR_PAGINA * 2)}>
          Mostrar mais ({filtrados.length - qtd})
        </button>
      )}
    </section>
  );
}
