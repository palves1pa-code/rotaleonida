"use client";
// Montador (prévia "em breve"): Armeiro e Oficina usam o mesmo componente.
// Item, foto, preço, ficha e onde achar são reais; atributos e peças são exemplo (marcados na tela).
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bell, Car, Check, Crown, Lock, MapPin, Plus, Route, X } from "lucide-react";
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

export function Montador({ config, recurso, somarBase, rotuloPecas }: Props) {
  const { bases, atributos, slots, lojas, fonteAtributos, seloPecas = "exemplo" } = config;
  const [baseId, setBaseId] = useState(bases[0]?.id);
  const [escolhas, setEscolhas] = useState<Record<string, string>>({});
  const [aberto, setAberto] = useState<string | null>(slots[0]?.id ?? null);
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
      <div className="montador-bases" role="listbox" aria-label="Escolher">
        {bases.map((b) => (
          <button
            key={b.id}
            role="option"
            aria-selected={b.id === base.id}
            className="montador-base"
            onClick={() => {
              setBaseId(b.id);
              setEscolhas({});
            }}
          >
            <Imagem base={b} />
            <span>{b.nome}</span>
          </button>
        ))}
      </div>

      <div className="montador-grade">
        <section className="montador-vitrine" aria-label={base.nome}>
          <Imagem base={base} grande />
          <h2>{base.nome}</h2>
          <p className="montador-preco-base">
            <small>{base.precoRotulo}</small> {base.preco != null && <b>{$(base.preco)}</b>}
          </p>
          {base.ficha.length > 0 && (
            <dl className="montador-ficha">
              {base.ficha
                .filter(([k]) => k !== "Preço" && k !== "Valor de venda")
                .map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
          )}
          {base.onde && (
            <p className="montador-onde">
              <MapPin size={16} aria-hidden /> <span>{base.onde}</span>
            </p>
          )}
          {base.slug && (
            <Link className="btn btn-mini" href={`/?p=${base.slug}`}>
              <MapPin size={16} aria-hidden /> Ver no mapa
            </Link>
          )}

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
        </section>

        <section className="montador-slots" aria-label={rotuloPecas}>
          <h3 className="montador-sub">
            {rotuloPecas} <span className="selo-exemplo">{seloPecas}</span>
          </h3>
          {slots.map((s) => {
            const atual = escolhas[s.id] ? opcaoPorId.get(escolhas[s.id]) : null;
            return (
              <div key={s.id} className={`montador-slot ${aberto === s.id ? "aberto" : ""}`}>
                <button className="montador-slot__topo" onClick={() => setAberto(aberto === s.id ? null : s.id)} aria-expanded={aberto === s.id}>
                  <span className="montador-slot__mais">{atual ? <Check size={16} strokeWidth={3} /> : <Plus size={16} />}</span>
                  <span>
                    <b>{s.nome}</b>
                    <small>{atual ? atual.nome : "Nenhum"}</small>
                  </span>
                  {atual && <span className="peca-preco">{$(atual.preco)}</span>}
                </button>
                {aberto === s.id && (
                  <ul className="montador-opcoes">
                    {s.opcoes.map((o) => (
                      <li key={o.id}>
                        <button aria-pressed={atual?.id === o.id} onClick={() => escolher(s.id, o.id)}>
                          <span>
                            <b>{o.nome}</b>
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
                )}
              </div>
            );
          })}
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
            {!escolhidas.length && <li className="dica">Escolha {rotuloPecas.toLowerCase()} ao lado.</li>}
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
