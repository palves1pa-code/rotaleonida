"use client";
// Montador: Armeiro e Oficina usam o mesmo componente.
// Item, foto, preço, ficha, atributos e onde achar são reais (com fonte). Acessórios das armas que gravamos na loja
// do jogo aparecem com preço e efeito (PecasJogo); nas outras armas e nos carros, a tela só lista os encaixes ("em breve").
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftRight, Bell, Car, Check, ChevronDown, Lock, MapPin, Search, Star, X } from "lucide-react";
import { SilhuetaArma } from "@/components/arsenal/SilhuetaArma";
import type { Base } from "@/lib/montador";
import type { ConfigMontador } from "@/lib/montador";
import { formatarNumero } from "@/lib/texto";
import { evento } from "@/lib/eventos";
import { passe, useBloqueado } from "@/lib/passe";
import { PecasJogo, resumoEscolhas, type Escolhas } from "./PecasJogo";

interface Props {
  config: ConfigMontador;
  recurso: "armeiro" | "oficina";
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

export function Montador({ config, recurso, rotuloPecas }: Props) {
  const { bases, atributos, slots, fonteAtributos } = config;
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
  const seletor = useRef<HTMLDialogElement>(null);
  const nomeTipo = config.bases[0]?.icone === "carro" ? "carro" : "arma";
  const [avisado, setAvisado] = useState(false);
  const [escolhas, setEscolhas] = useState<Escolhas>({});
  useEffect(() => setEscolhas({}), [baseId]);
  const gravadas = useMemo(() => bases.filter((b) => config.acessorios?.[b.id]), [bases, config.acessorios]);
  // sem o Passe, o valor de venda do carro fica borrado (o preço da arma na loja continua aberto)
  const bloqueado = useBloqueado();
  const chaveAviso = `rotaleonida:aviso:${recurso}`;
  useEffect(() => {
    try {
      setAvisado(localStorage.getItem(chaveAviso) === "1");
    } catch {}
  }, [chaveAviso]);

  const base = bases.find((b) => b.id === baseId) ?? bases[0];
  if (!base) return null;
  const acc = config.acessorios?.[base.id];
  const efeitos = acc ? resumoEscolhas(acc, escolhas).efeitos : {};
  const escolher = (compId: string, i: number | null) => {
    setEscolhas((e) => {
      const n = { ...e };
      if (i == null) delete n[compId];
      else n[compId] = i;
      return n;
    });
    evento(`${recurso}_peca_escolhida`);
  };
  const fichaVisivel = base.ficha.filter(([k]) => k !== "Preço" && k !== "Valor de venda");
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
            <small>{base.precoRotulo}</small>{" "}
            {base.preco != null &&
              (bloqueado && base.precoRotulo === "Vale na venda" ? (
                <button className="chip chip-passe" onClick={() => passe.abrir("valor")}>
                  <b className="plano-borrado" aria-hidden>
                    $••.•••
                  </b>{" "}
                  <Lock size={12} strokeWidth={2.5} aria-hidden /> Passe
                </button>
              ) : (
                <b>{$(base.preco)}</b>
              ))}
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
              const v = Math.max(0, Math.min(100, base.stats[a.id] ?? 0));
              const d = Math.round((efeitos[a.id] ?? 0) * 10);
              const fim = Math.max(0, Math.min(100, v + d));
              return (
                <li key={a.id}>
                  <span>{a.nome}</span>
                  <span className="montador-barra">
                    <i style={{ width: `${Math.min(v, fim)}%` }} />
                    {d !== 0 && <i className={d > 0 ? "mais" : "menos"} style={{ left: `${Math.min(v, fim)}%`, width: `${Math.abs(fim - v)}%` }} />}
                  </span>
                  <b>
                    {dez(fim)}
                    {d !== 0 && <small className={d > 0 ? "mais" : "menos"}> {d > 0 ? "+" : "−"}{dez(Math.abs(d))}</small>}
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
          {acc ? (
            <PecasJogo acc={acc} atributos={atributos} escolhas={escolhas} onEscolher={escolher} onLimpar={() => setEscolhas({})} />
          ) : (
          <section className="montador-slots montador-breve" aria-label={rotuloPecas}>
            <h3 className="montador-sub">
              {rotuloPecas} <span className="selo-exemplo">em breve</span>
            </h3>
            {gravadas.length > 0 ? (
              <>
                <p className="dica">
                  Estamos gravando a loja de armas do jogo arma por arma. Já dá para ver peças, preços e efeitos destas:
                </p>
                <div className="pecas-gravadas">
                  {gravadas.map((b) => (
                    <button key={b.id} className="chip chip-mini" onClick={() => setBaseId(b.id)}>
                      {b.nome}
                    </button>
                  ))}
                </div>
                <p className="dica">Encaixes que a loja mostra (cada arma tem os seus):</p>
              </>
            ) : (
              <p className="dica">
                Nenhuma fonte publicou ainda {rotuloPecas === "Peças" ? "as peças das oficinas" : "os acessórios das lojas"} do jogo, com preço e
                efeito. Quando sair, você troca cada encaixe aqui, vê o total e traça a rota pelas lojas no mapa.
              </p>
            )}
            <ul className="montador-breve__lista">
              {slots.map((s) => (
                <li key={s.id}>
                  <Lock size={14} aria-hidden /> {s.nome}
                </li>
              ))}
            </ul>
            <button className="btn montador-avisar" onClick={avisar} disabled={avisado}>
              {avisado ? <Check size={18} aria-hidden /> : <Bell size={18} aria-hidden />}
              {avisado ? "Anotado! Avisamos aqui quando lançar" : `Quero ${rotuloPecas.toLowerCase()} quando lançar`}
            </button>
          </section>
          )}
        </div>
      </div>
    </div>
  );
}
