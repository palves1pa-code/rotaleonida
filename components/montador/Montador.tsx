"use client";
// Montador (prévia "em breve"): Armeiro e Oficina usam o mesmo componente.
// Item, foto, preço, ficha e onde achar são reais; atributos e peças são exemplo (marcados na tela).
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftRight, Bell, Car, Check, ChevronDown, Crown, Lock, MapPin, Route, Search, Star, X } from "lucide-react";
import { SilhuetaArma } from "@/components/arsenal/SilhuetaArma";
import type { Base } from "@/lib/montador";
import type { ConfigMontador, Opcao } from "@/lib/montador";
import { formatarNumero } from "@/lib/texto";
import { evento } from "@/lib/eventos";

interface Props {
  config: ConfigMontador;
  recurso: "armeiro" | "oficina";
  /** soma o preço do item ao total (arma: sim; carro achado na rua: não) */
  somarBase: boolean;
  rotuloPecas: string;
  /** selo ao lado das peças e preços (padrão: "exemplo") */
  seloPecas?: string;
}

const $ = (n: number) => `$${formatarNumero(n)}`;
// atributos guardados de 0 a 100; na tela, de 0 a 10 com uma casa
const dez = (n: number) => (n / 10).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Imagem({ base, grande = false }: { base: Base; grande?: boolean }) {
  if (base.foto)
    return grande ? (
      <img className="montador-foto" src={base.foto} alt={base.nome} width={640} height={360} />
    ) : (
      <img src={base.foto} alt="" width={120} height={68} loading="lazy" />
    );
  return (
    <span className={grande ? "montador-foto montador-foto--icone" : "montador-base__icone"} aria-hidden>
      {base.icone === "carro" ? <Car size={grande ? 72 : 30} strokeWidth={1.5} /> : <SilhuetaArma tipo={base.icone ?? ""} largura={grande ? 260 : 96} />}
    </span>
  );
}

export function Montador({ config, recurso, somarBase, rotuloPecas, seloPecas: seloProp }: Props) {
  const { bases, atributos, slots, lojas, fonteAtributos } = config;
  const seloPecas = seloProp ?? config.seloPecas ?? "exemplo";
  const [baseId, setBaseId] = useState(bases[0]?.id);
  // filtro por classe e busca (só aparecem quando há bases com classe, como na Oficina)
  const [grupo, setGrupo] = useState("");
  const [busca, setBusca] = useState("");
  const grupos = useMemo(() => {
    const n = new Map<string, number>();
    bases.forEach((b) => b.grupo && n.set(b.grupo, (n.get(b.grupo) ?? 0) + 1));
    return [...n.entries()];
  }, [bases]);
  const visiveis = useMemo(() => {
    const q = busca.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return bases.filter(
      (b) =>
        (!grupo || (grupo === "standout" ? b.standout : b.grupo === grupo)) &&
        (!q || b.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(q)),
    );
  }, [bases, grupo, busca]);
  const nStandout = useMemo(() => bases.filter((b) => b.standout).length, [bases]);
  const [escolhas, setEscolhas] = useState<Record<string, string>>({});
  const seletor = useRef<HTMLDialogElement>(null);
  const nomeTipo = config.bases[0]?.icone === "carro" ? "carro" : "arma";
  const [avisado, setAvisado] = useState(false);
  const [dica, setDica] = useState(false);
  const chaveAviso = `rotaleonida:aviso:${recurso}`;
  useEffect(() => {
    try {
      setAvisado(localStorage.getItem(chaveAviso) === "1");
    } catch {}
  }, [chaveAviso]);

  const base = bases.find((b) => b.id === baseId) ?? bases[0];
  const opcaoPorId = useMemo(() => new Map(slots.flatMap((s) => s.opcoes.map((o) => [o.id, o] as const))), [slots]);
  const escolhidas = slots.map((s) => escolhas[s.id] && opcaoPorId.get(escolhas[s.id])).filter((o): o is Opcao => !!o);
  const delta = (atr: string) => escolhidas.reduce((s, o) => s + (o.efeitos[atr] ?? 0), 0);
  const totalPecas = escolhidas.reduce((s, o) => s + o.preco, 0);
  const total = totalPecas + (somarBase ? base?.preco ?? 0 : 0);
  // exemplo: cada peça é vendida numa das lojas do mapa (distribuição ilustrativa)
  const paradas = useMemo(() => {
    const m = new Map<string, { loja: (typeof lojas)[number]; itens: Opcao[] }>();
    escolhidas.forEach((o) => {
      const loja = lojas[[...o.id].reduce((s, c) => s + c.charCodeAt(0), 0) % Math.max(1, Math.min(3, lojas.length))];
      if (!loja) return;
      const p = m.get(loja.slug) ?? { loja, itens: [] };
      p.itens.push(o);
      m.set(loja.slug, p);
    });
    return [...m.values()];
  }, [escolhidas, lojas]);

  if (!base) return null;
  const fichaVisivel = base.ficha.filter(([k]) => k !== "Preço" && k !== "Valor de venda");
  const escolher = (slot: string, op: string) => {
    setEscolhas((e) => (e[slot] === op ? Object.fromEntries(Object.entries(e).filter(([k]) => k !== slot)) : { ...e, [slot]: op }));
    evento(`${recurso}_peca_testada`);
  };
  const avisar = () => {
    try {
      localStorage.setItem(chaveAviso, "1");
    } catch {}
    setAvisado(true);
    evento(`${recurso}_quero_ser_avisado`);
  };

  return (
    <div className="montador">
      <dialog
        ref={seletor}
        className="montador-seletor"
        aria-label={`Escolher ${nomeTipo}`}
        onClick={(e) => e.target === e.currentTarget && seletor.current?.close()}
      >
        <div className="montador-seletor__caixa">
          <div className="montador-seletor__topo">
            <h2>Escolher {nomeTipo}</h2>
            <button className="icone-btn" aria-label="Fechar" onClick={() => seletor.current?.close()}>
              <X size={18} />
            </button>
          </div>
          <label className="busca montador-busca">
            <Search size={16} aria-hidden />
            <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar pelo nome" aria-label="Buscar pelo nome" />
          </label>
          {grupos.length > 1 && (
            <div className="filtro-tipos" role="group" aria-label="Filtrar por classe">
              <button className="chip chip-mini" aria-pressed={!grupo} onClick={() => setGrupo("")}>
                Todos <span className="chip-conta">{bases.length}</span>
              </button>
              {nStandout > 0 && (
                <button className="chip chip-mini" aria-pressed={grupo === "standout"} onClick={() => setGrupo(grupo === "standout" ? "" : "standout")}>
                  <Star size={12} aria-hidden /> Standouts <span className="chip-conta">{nStandout}</span>
                </button>
              )}
              {grupos.map(([g, n]) => (
                <button key={g} className="chip chip-mini" aria-pressed={grupo === g} onClick={() => setGrupo(grupo === g ? "" : g)}>
                  {g} <span className="chip-conta">{n}</span>
                </button>
              ))}
            </div>
          )}
          <div className="montador-bases" role="listbox" aria-label={`Escolher ${nomeTipo}`}>
            {!visiveis.length && <p className="dica">Nada com esse nome{grupo ? " nesta classe" : ""}.</p>}
            {visiveis.map((b) => (
              <button
                key={b.id}
                role="option"
                aria-selected={b.id === base.id}
                className="montador-base"
                onClick={() => {
                  setBaseId(b.id);
                  setEscolhas({});
                  seletor.current?.close();
                  evento(`${recurso}_base_trocada`);
                }}
              >
                <Imagem base={b} />
                <span>
                  {b.standout && <Star size={11} className="montador-base__estrela" aria-label="Standout" />}
                  {b.nome}
                </span>
                {b.grupo && <small>{b.grupo}</small>}
              </button>
            ))}
          </div>
        </div>
      </dialog>

      <div className="montador-grade">
        <section className="montador-vitrine" aria-label={base.nome}>
          <div className="montador-vitrine__fixo">
          <div className="montador-vitrine__foto">
            <Imagem base={base} grande />
            <button className="btn btn-mini montador-trocar" onClick={() => seletor.current?.showModal()}>
              <ArrowLeftRight size={16} aria-hidden /> Trocar {nomeTipo}
              <span className="chip-conta">{bases.length}</span>
            </button>
          </div>
          <h2>{base.nome}</h2>
          <p className="montador-preco-base">
            <small>{base.precoRotulo}</small> {base.preco != null && <b>{$(base.preco)}</b>}
          </p>
          <h3 className="montador-sub">
            Atributos{" "}
            {fonteAtributos ? (
              <span className="selo-exemplo selo-fonte" title={`Números do jogo segundo ${fonteAtributos}, ainda não conferidos por nós`}>
                {fonteAtributos} · 0 a 10
              </span>
            ) : (
              <span className="selo-exemplo">exemplo</span>
            )}
          </h3>
          <ul className="montador-stats">
            {atributos.map((a) => {
              const v = base.stats[a.id] ?? 0;
              const d = delta(a.id);
              const final = Math.max(0, Math.min(100, v + d));
              return (
                <li key={a.id}>
                  <span>{a.nome}</span>
                  <span className="montador-barra">
                    <i style={{ width: `${Math.min(v, final)}%` }} />
                    {d > 0 && <i className="mais" style={{ left: `${v}%`, width: `${final - v}%` }} />}
                    {d < 0 && <i className="menos" style={{ left: `${final}%`, width: `${v - final}%` }} />}
                  </span>
                  <b className={d > 0 ? "mais" : d < 0 ? "menos" : ""}>
                    {dez(final)}
                    {d !== 0 && <small> ({d > 0 ? "+" : "−"}{dez(Math.abs(d))})</small>}
                  </b>
                </li>
              );
            })}
          </ul>
          </div>
          {fichaVisivel.length > 0 && (
            <dl className="montador-ficha">
              {fichaVisivel.slice(0, 4).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {fichaVisivel.length > 4 && (
            <details className="montador-ficha-mais">
              <summary>
                Ficha completa <ChevronDown size={14} aria-hidden />
              </summary>
              <dl className="montador-ficha">
                {fichaVisivel.slice(4).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          {base.onde && (
            <p className="montador-onde">
              <MapPin size={16} aria-hidden /> <span>{base.onde}</span>
            </p>
          )}
          {base.slug && (
            <Link prefetch={false} className="btn btn-mini" href={`/?p=${base.slug}`}>
              <MapPin size={16} aria-hidden /> Ver no mapa
            </Link>
          )}

        </section>

        <div className="montador-direita">
        <div className="montador-stats-fixos" aria-hidden>
          <b className="montador-stats-fixos__nome">{base.nome}</b>
          <ul>
            {atributos.map((a) => {
              const v = base.stats[a.id] ?? 0;
              const d = delta(a.id);
              const final = Math.max(0, Math.min(100, v + d));
              return (
                <li key={a.id}>
                  <small>{a.nome}</small>
                  <span className="montador-barra">
                    <i style={{ width: `${Math.min(v, final)}%` }} />
                    {d > 0 && <i className="mais" style={{ left: `${v}%`, width: `${final - v}%` }} />}
                    {d < 0 && <i className="menos" style={{ left: `${final}%`, width: `${v - final}%` }} />}
                  </span>
                  <b className={d > 0 ? "mais" : d < 0 ? "menos" : ""}>
                    {dez(final)}
                    {d !== 0 && <small>{d > 0 ? " ▲" : " ▼"}</small>}
                  </b>
                </li>
              );
            })}
          </ul>
        </div>
        <section className="montador-slots" aria-label={rotuloPecas}>
          <h3 className="montador-sub">
            {rotuloPecas} <span className="selo-exemplo">{seloPecas}</span>
          </h3>
          <div className="montador-slots__grade">
            {slots.map((s) => {
              const atual = escolhas[s.id] ? opcaoPorId.get(escolhas[s.id]) : null;
              return (
                <div key={s.id} className={`montador-slot ${atual ? "escolhido" : ""}`}>
                  <div className="montador-slot__topo">
                    <b>{s.nome}</b>
                    <small>{atual ? atual.nome : "De fábrica"}</small>
                  </div>
                  <ul className="montador-opcoes">
                    {s.opcoes.map((o) => (
                      <li key={o.id}>
                        <button aria-pressed={atual?.id === o.id} onClick={() => escolher(s.id, o.id)}>
                          <span>
                            <b>
                              {atual?.id === o.id && <Check size={14} strokeWidth={3} aria-hidden />} {o.nome}
                            </b>
                            <small>
                              {Object.entries(o.efeitos)
                                .map(([k, v]) => `${atributos.find((a) => a.id === k)?.nome} ${v > 0 ? "+" : "−"}${dez(Math.abs(v))}`)
                                .join(" · ")}
                            </small>
                          </span>
                          <span className="peca-preco">{$(o.preco)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <section className="montador-resumo" id="montagem" aria-label="Resumo">
          <h3 className="montador-sub">Sua montagem</h3>
          <ul className="montador-itens">
            {somarBase && base.preco != null && (
              <li>
                <span>{base.nome}</span>
                <b>{$(base.preco)}</b>
              </li>
            )}
            {escolhidas.map((o) => (
              <li key={o.id}>
                <span>{o.nome}</span>
                <b>{$(o.preco)}</b>
                <button className="icone-btn" aria-label={`Tirar ${o.nome}`} onClick={() => setEscolhas((e) => Object.fromEntries(Object.entries(e).filter(([, v]) => v !== o.id)))}>
                  <X size={14} />
                </button>
              </li>
            ))}
            {!escolhidas.length && <li className="dica">Escolha {rotuloPecas.toLowerCase()} acima.</li>}
          </ul>
          <p className="outfit-total">
            <span>{seloPecas === "exemplo" ? "Total" : `Total (${rotuloPecas.toLowerCase()} com ${seloPecas})`}</span>
            <b>{$(total)}</b>
          </p>
          {paradas.length > 0 && (
            <>
              <h4>
                {paradas.length === 1 ? "Loja para visitar" : `${paradas.length} lojas para visitar`} <span className="selo-exemplo">exemplo</span>
              </h4>
              <ol className="outfit-lojas">
                {paradas.map(({ loja, itens }) => (
                  <li key={loja.slug}>
                    <span className="outfit-loja-topo">
                      <b>{loja.nome}</b>
                      <span className="peca-preco">{$(itens.reduce((s, i) => s + i.preco, 0))}</span>
                    </span>
                    <small>
                      {loja.onde ? `${loja.onde} — ` : ""}
                      {itens.map((i) => i.nome).join(", ")}
                    </small>
                  </li>
                ))}
              </ol>
            </>
          )}
          <button className="btn btn-principal montador-rota" onClick={() => (setDica(true), evento(`${recurso}_rota_tentada`))}>
            <Route size={18} aria-hidden /> Traçar rota no mapa
            <span className="passe-mini">
              <Lock size={11} strokeWidth={3} aria-hidden /> Passe
            </span>
          </button>
          {dica && (
            <p className="dica" role="status">
              <Crown size={14} aria-hidden /> Em breve: a rota passa {base.slug && !somarBase ? "pelo carro, " : ""}pelas lojas na melhor ordem, como no
              outfit.
            </p>
          )}
          <button className="btn montador-avisar" onClick={avisar} disabled={avisado}>
            {avisado ? <Check size={18} aria-hidden /> : <Bell size={18} aria-hidden />}
            {avisado ? "Anotado! Avisamos aqui quando lançar" : "Quero usar quando lançar"}
          </button>
        </section>
        </div>
      </div>
      {escolhidas.length > 0 && (
        <a className="outfit-barra montador-barra-cel" href="#montagem">
          <span>
            {escolhidas.length} {escolhidas.length === 1 ? "item" : "itens"}
          </span>
          <b>{$(total)}</b>
          <span className="outfit-barra__ver">Ver montagem</span>
        </a>
      )}
    </div>
  );
}
