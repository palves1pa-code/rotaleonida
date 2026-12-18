"use client";

import { urlDados } from "@/lib/versao";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MapPin, Plus, Search, Share2, Trash2, X } from "lucide-react";
import dados from "@/data/armas.json";
import { usePinos } from "@/lib/pinos";
import { SilhuetaArma } from "./arsenal/SilhuetaArma";
import { FotoArma } from "./arsenal/FotoArma";
import { urlFotoRaro } from "@/lib/raros";
import { normalizar } from "@/lib/texto";

type Local = "comigo" | "carro" | "esconderijo";
interface Item { armaId: string; local: Local; acessorios: string[]; acabamento: string }
interface Arsenal { id: string; nome: string; itens: Item[] }

const LOCAIS: { id: Local; nome: string; dica: string }[] = [
  { id: "comigo", nome: "Comigo", dica: "O que o personagem leva no corpo (o jogo limita a quantidade)" },
  { id: "carro", nome: "No porta-malas", dica: "Guardadas no carro pessoal" },
  { id: "esconderijo", nome: "No esconderijo", dica: "No armário de armas do esconderijo" },
];
const ACESSORIOS = ["Mira", "Silenciador", "Carregador estendido", "Empunhadura"];
const ACABAMENTOS = ["Padrão", "Cor personalizada", "Gravado"];
const SEM_ACESSORIO = new Set(["corpo-a-corpo", "arremessaveis"]);
const ARMA = Object.fromEntries(dados.armas.map((a) => [a.id, a]));
// como cada variante é obtida (data/armas-variantes.json, campo "obter")
const OBTER: Record<string, string> = {
  loja: "Vendida em loja",
  desafio: "Desafio de estande",
  missao: "Missão",
  ultimate: "Ultimate Edition",
  operacao: "Operação ilegal",
  evento: "Evento aleatório",
  presente: "Presente",
  mundo: "Achada no mapa",
  "a-confirmar": "A confirmar",
};
interface Variante {
  id: string;
  nome: string;
  slug: string | null;
  base: string | null;
  obter: string;
  perdivel?: boolean;
  identificacao?: string;
  preco: string | null;
  precoFonteUnica?: boolean;
  onde: string | null;
  traduzido: boolean;
  fotos?: number;
}
const dinheiro = (n: number) => `$${n.toLocaleString("pt-BR")}`;
const CHAVE = "rotaleonida:arsenal:v1";
const novo = (n: number): Arsenal => ({ id: `ars-${Date.now().toString(36)}`, nome: `Meu arsenal ${n}`, itens: [] });

function codificar(a: Arsenal) {
  const min = { n: a.nome, i: a.itens.map((x) => [x.armaId, x.local, x.acessorios, x.acabamento]) };
  return btoa(unescape(encodeURIComponent(JSON.stringify(min))));
}
function decodificar(s: string): Arsenal | null {
  try {
    const m = JSON.parse(decodeURIComponent(escape(atob(s))));
    const itens = (m.i as [string, Local, string[], string][])
      .filter(([id, l]) => ARMA[id] && LOCAIS.some((x) => x.id === l))
      .map(([armaId, local, acessorios, acabamento]) => ({ armaId, local, acessorios: acessorios.filter((x) => ACESSORIOS.includes(x)), acabamento: ACABAMENTOS.includes(acabamento) ? acabamento : "Padrão" }));
    return { id: `ars-${Date.now().toString(36)}`, nome: String(m.n).slice(0, 60), itens };
  } catch {
    return null;
  }
}

export function ArsenalApp() {
  const [arsenais, setArsenais] = useState<Arsenal[]>([]);
  const [atualId, setAtualId] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [importado, setImportado] = useState(false);
  const pinos = usePinos();
  const [variantes, setVariantes] = useState<Variante[]>([]);
  const [obter, setObter] = useState<string | null>(null);
  useEffect(() => {
    fetch(urlDados("variantes.json"))
      .then((r) => (r.ok ? r.json() : []))
      .then(setVariantes)
      .catch(() => {});
  }, []);

  // carrega do aparelho e de um link compartilhado (#a=...)
  useEffect(() => {
    let lista: Arsenal[] = [];
    try {
      lista = JSON.parse(localStorage.getItem(CHAVE) ?? "[]");
    } catch {}
    const hash = new URLSearchParams(window.location.hash.slice(1)).get("a");
    const deLink = hash ? decodificar(hash) : null;
    if (deLink) {
      lista = [...lista, { ...deLink, nome: `${deLink.nome} (recebido)` }];
      setImportado(true);
      history.replaceState(null, "", window.location.pathname);
    }
    if (!lista.length) lista = [novo(1)];
    setArsenais(lista);
    setAtualId((deLink ? lista[lista.length - 1] : lista[0]).id);
  }, []);
  useEffect(() => {
    if (!arsenais.length) return;
    try {
      if (localStorage.getItem(CHAVE) === JSON.stringify(arsenais)) return;
      localStorage.setItem(CHAVE, JSON.stringify(arsenais));
      window.dispatchEvent(new Event("rl:dados-mudaram"));
    } catch {}
  }, [arsenais]);
  // Atualizado pela nuvem (login em outro aparelho): recarrega
  useEffect(() => {
    const recarregar = () => {
      try {
        const l = JSON.parse(localStorage.getItem(CHAVE) ?? "[]") as Arsenal[];
        if (l.length) {
          setArsenais(l);
          setAtualId((id) => (l.some((a) => a.id === id) ? id : l[0].id));
        }
      } catch {}
    };
    window.addEventListener("rl:arsenal-da-nuvem", recarregar);
    return () => window.removeEventListener("rl:arsenal-da-nuvem", recarregar);
  }, []);

  const atual = arsenais.find((a) => a.id === atualId) ?? null;
  const alterar = (f: (a: Arsenal) => Arsenal) => setArsenais((l) => l.map((a) => (a.id === atualId ? f(a) : a)));
  const marcados = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of pinos) if (p.armaId) m.set(p.armaId, (m.get(p.armaId) ?? 0) + 1);
    return m;
  }, [pinos]);

  const termo = normalizar(busca);
  const catalogo = dados.armas.filter(
    (a) => (!tipo || a.tipo === tipo) && (!termo || normalizar(`${a.nome} ${a.original} ${a.descricao ?? ""}`).includes(termo)),
  );
  const contagemObter = variantes.reduce<Record<string, number>>((m, v) => ((m[v.obter] = (m[v.obter] ?? 0) + 1), m), {});
  const listaVariantes = obter ? variantes.filter((v) => v.obter === obter) : variantes;

  async function compartilhar() {
    if (!atual) return;
    const url = `${window.location.origin}/arsenal#a=${codificar(atual)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${atual.nome} · Rota Leonida`, url });
        return;
      } catch {}
    }
    await navigator.clipboard?.writeText(url);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  if (!atual) return <p className="dica">Carregando…</p>;
  const noArsenal = (id: string) => atual.itens.find((i) => i.armaId === id);

  return (
    <div className="arsenal">
      {importado && <p className="aviso-dados">Arsenal recebido por link e salvo na sua lista.</p>}

      {/* ---- Arsenal atual ---- */}
      <section className="arsenal-atual">
        <div className="arsenal-topo">
          <select value={atual.id} onChange={(e) => setAtualId(e.target.value)} aria-label="Escolher arsenal">
            {arsenais.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nome}
              </option>
            ))}
          </select>
          <button
            className="chip"
            onClick={() => {
              const n = novo(arsenais.length + 1);
              setArsenais([...arsenais, n]);
              setAtualId(n.id);
            }}
          >
            <Plus size={16} aria-hidden /> Novo
          </button>
        </div>
        <label className="campo">
          <span className="rotulo-placa">Nome do arsenal</span>
          <input value={atual.nome} maxLength={60} onChange={(e) => alterar((a) => ({ ...a, nome: e.target.value }))} />
        </label>

        {LOCAIS.map((l) => {
          const itens = atual.itens.filter((i) => i.local === l.id);
          return (
            <div key={l.id} className="arsenal-local">
              <h3>
                {l.nome} <small>{itens.length}</small>
              </h3>
              <p className="dica">{l.dica}</p>
              {itens.length === 0 && <p className="dica">Nada aqui ainda. Adicione pelo catálogo de armas.</p>}
              <ul>
                {itens.map((i) => {
                  const a = ARMA[i.armaId];
                  return (
                    <li key={i.armaId} className="arsenal-item">
                      <div className="arsenal-item-topo">
                        <FotoArma arma={a} largura={60} />
                        <b>{a.nome}</b>
                        <select
                          value={i.local}
                          aria-label="Mover para"
                          onChange={(e) =>
                            alterar((x) => ({ ...x, itens: x.itens.map((y) => (y.armaId === i.armaId ? { ...y, local: e.target.value as Local } : y)) }))
                          }
                        >
                          {LOCAIS.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.nome}
                            </option>
                          ))}
                        </select>
                        <button
                          className="icone-btn"
                          aria-label={`Tirar ${a.nome} do arsenal`}
                          onClick={() => alterar((x) => ({ ...x, itens: x.itens.filter((y) => y.armaId !== i.armaId) }))}
                        >
                          <X size={18} />
                        </button>
                      </div>
                      {!SEM_ACESSORIO.has(a.tipo) && (
                        <div className="filtros">
                          {ACESSORIOS.map((ac) => (
                            <button
                              key={ac}
                              className="chip chip-mini"
                              aria-pressed={i.acessorios.includes(ac)}
                              onClick={() =>
                                alterar((x) => ({
                                  ...x,
                                  itens: x.itens.map((y) =>
                                    y.armaId === i.armaId
                                      ? { ...y, acessorios: y.acessorios.includes(ac) ? y.acessorios.filter((z) => z !== ac) : [...y.acessorios, ac] }
                                      : y,
                                  ),
                                }))
                              }
                            >
                              {ac}
                            </button>
                          ))}
                          <select
                            value={i.acabamento}
                            aria-label="Acabamento"
                            onChange={(e) =>
                              alterar((x) => ({ ...x, itens: x.itens.map((y) => (y.armaId === i.armaId ? { ...y, acabamento: e.target.value } : y)) }))
                            }
                          >
                            {ACABAMENTOS.map((ac) => (
                              <option key={ac}>{ac}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        <p className="dica">
          Acessórios e acabamento são os que você <b>quer</b> usar: ainda não confirmamos quais cabem em cada arma.
        </p>
        <div className="filtros">
          <button className="btn btn-principal" onClick={compartilhar} disabled={!atual.itens.length}>
            <Share2 size={18} aria-hidden /> Compartilhar arsenal
          </button>
          {arsenais.length > 1 && (
            <button
              className="chip"
              onClick={() => {
                if (!confirm(`Apagar "${atual.nome}"?`)) return;
                const resto = arsenais.filter((a) => a.id !== atual.id);
                setArsenais(resto);
                setAtualId(resto[0].id);
              }}
            >
              <Trash2 size={16} aria-hidden /> Apagar
            </button>
          )}
        </div>
        {copiado && <p className="dica">Link copiado!</p>}
      </section>

      {/* ---- Variantes e armas únicas (GTABase + Map Genie) ---- */}
      {variantes.length > 0 && (
        <section className="arsenal-variantes">
          <h2>Variantes e armas únicas · como conseguir</h2>
          <p className="dica">
            {variantes.length} versões especiais de armas: vendidas em lojas, prêmios de missão e de desafio, achadas no mapa e
            exclusivas da Ultimate Edition. Lista e forma de obter: GTABase (uso autorizado); local no mapa, foto e preço: Map
            Genie (uso autorizado). Textos traduzidos e resumidos por nós.
          </p>
          <div className="filtros">
            <button className="chip chip-mini" aria-pressed={!obter} onClick={() => setObter(null)}>
              Todas
            </button>
            {Object.entries(OBTER)
              .filter(([id]) => contagemObter[id])
              .map(([id, nome]) => (
                <button key={id} className="chip chip-mini" aria-pressed={obter === id} onClick={() => setObter(obter === id ? null : id)}>
                  {nome} <small>{contagemObter[id]}</small>
                </button>
              ))}
          </div>
          <ul className="catalogo">
            {listaVariantes.map((v) => {
              const base = v.base ? ARMA[v.base] : null;
              return (
                <li key={v.id} className="catalogo-item">
                  {v.fotos && v.slug ? (
                    <Link prefetch={false} href={`/?p=${v.slug}`} className="variante-foto" aria-label={`Ver ${v.nome} no mapa`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={urlFotoRaro(v.id)} alt="" loading="lazy" width={96} height={54} />
                    </Link>
                  ) : (
                    <SilhuetaArma tipo={(base && (("silhueta" in base && base.silhueta) || base.tipo)) || "pistolas"} />
                  )}
                  <span className="catalogo-nome">
                    <b>{v.nome}</b>
                    <small>
                      {OBTER[v.obter] ?? v.obter}
                      {base ? ` · versão de ${base.nome}` : ""}
                      {v.perdivel ? " · perdível: pegue na hora" : ""}
                      {v.identificacao === "provavel" ? " · identificação provável" : ""}
                    </small>
                    <small>
                      {v.preco ? `${v.preco}${v.precoFonteUnica ? " (uma fonte)" : ""} · ` : ""}
                      {v.onde ?? "Como conseguir: a confirmar"}
                    </small>
                  </span>
                  {v.slug && (
                    <span className="catalogo-acoes">
                      <Link prefetch={false} className="chip chip-mini" href={`/?p=${v.slug}`}>
                        <MapPin size={14} aria-hidden /> Ver no mapa
                      </Link>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* ---- Catálogo ---- */}
      <section className="arsenal-catalogo">
        <h2>Catálogo de armas</h2>
        <div className="busca busca-pagina">
          <Search size={18} aria-hidden />
          <input type="search" placeholder="Buscar arma…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar arma" />
        </div>
        <div className="filtros">
          <button className="chip chip-mini" aria-pressed={!tipo} onClick={() => setTipo(null)}>
            Todas
          </button>
          {dados.tipos.map((t) => (
            <button key={t.id} className="chip chip-mini" aria-pressed={tipo === t.id} onClick={() => setTipo(tipo === t.id ? null : t.id)}>
              {t.nome}
            </button>
          ))}
        </div>
        <ul className="catalogo">
          {catalogo.map((a) => {
            const ja = noArsenal(a.id);
            const n = marcados.get(a.id) ?? 0;
            return (
              <li key={a.id} className="catalogo-item">
                <FotoArma arma={a} />
                <span className="catalogo-nome">
                  <b>{a.nome}</b>
                  <small>
                    {dados.tipos.find((t) => t.id === a.tipo)?.nome}
                    {a.nome !== a.original ? ` · ${a.original}` : ""}
                    {a.descricao ? ` · ${a.descricao}` : ""}
                    {n > 0 && ` · ${n} ${n === 1 ? "local marcado" : "locais marcados"}`}
                  </small>
                  {a.status === "a-confirmar" ? (
                    <small>A confirmar no jogo final: {a.nota}</small>
                  ) : (
                    <small>
                      {a.preco ? `${dinheiro(a.preco)} na loja · ` : ""}
                      {a.comoObter ?? "Como conseguir: a confirmar"}
                    </small>
                  )}
                </span>
                <span className="catalogo-acoes">
                  <Link prefetch={false} className="chip chip-mini" href={`/?marcar=arma:${a.id}`} title={`Marcar no mapa onde está: ${a.nome}`}>
                    <MapPin size={14} aria-hidden /> Marcar no mapa
                  </Link>
                  {ja ? (
                    <span className="chip chip-mini ativo">No arsenal</span>
                  ) : (
                    <button
                      className="chip chip-mini"
                      onClick={() =>
                        alterar((x) => ({ ...x, itens: [...x.itens, { armaId: a.id, local: "comigo", acessorios: [], acabamento: "Padrão" }] }))
                      }
                    >
                      <Plus size={14} aria-hidden /> Adicionar
                    </button>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
