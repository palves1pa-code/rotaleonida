"use client";
// Página Progresso: cartões das seções (como o menu Progresso do jogo), abas, categorias, grade de itens e painel
// de detalhes. O caminho fica no hash (#veiculos/carros/coupes) para dar para compartilhar e voltar.
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, Lock, X } from "lucide-react";
import type { AbaPg, GrupoPg, ItemPg, SecaoPg } from "@/lib/progresso-jogo";
import { colecaoJogo, useColecaoJogo } from "@/lib/progresso";

type Caminho = { s?: string; a?: string; g?: string; i?: string };

function lerHash(): Caminho {
  const [s, a, g, i] = decodeURIComponent(window.location.hash.replace(/^#/, "")).split("/");
  return { s: s || undefined, a: a || undefined, g: g || undefined, i: i || undefined };
}
const hashDe = (c: Caminho) => [c.s, c.a, c.g, c.i].filter(Boolean).join("/");

const fmt = (n: number) => n.toLocaleString("pt-BR");

export function ProgressoApp({ secoes }: { secoes: SecaoPg[] }) {
  const [c, setC] = useState<Caminho>({});
  const tenho = useColecaoJogo();

  useEffect(() => {
    const ler = () => setC(lerHash());
    ler();
    window.addEventListener("hashchange", ler);
    return () => window.removeEventListener("hashchange", ler);
  }, []);

  const ir = useCallback((novo: Caminho, substituir = false) => {
    const h = hashDe(novo);
    const url = h ? `#${h}` : window.location.pathname + window.location.search;
    if (substituir) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    setC(novo);
    if (!novo.i) window.scrollTo({ top: Math.min(window.scrollY, 120), behavior: "smooth" });
  }, []);

  const secao = secoes.find((s) => s.id === c.s);
  if (!secao) return <Hub secoes={secoes} ir={ir} />;

  const aba = secao.abas.find((a) => a.id === c.a) ?? secao.abas[0];
  const grupo = aba?.grupos?.find((g) => g.id === c.g);
  return <TelaSecao secao={secao} aba={aba} grupo={grupo} itemId={c.i} ir={ir} tenho={tenho} />;
}

function Hub({ secoes, ir }: { secoes: SecaoPg[]; ir: (c: Caminho) => void }) {
  return (
    <ul className="pg-hub">
      {secoes.map((s) => {
        const conteudo = (
          <>
            {s.capa ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.capa} alt="" loading="lazy" decoding="async" />
            ) : (
              <span className="pg-hub__sem-capa" aria-hidden />
            )}
            <span className="pg-hub__nome">{s.nome}</span>
            {s.total !== null && (
              <span className="pg-hub__total">
                <b>{fmt(s.total)}</b> {s.rotuloTotal ?? "itens"}
              </span>
            )}
            <span className="pg-hub__resumo">{s.resumo}</span>
          </>
        );
        return (
          <li key={s.id}>
            {s.href ? (
              <Link prefetch={false} href={s.href} className="pg-hub__cartao">
                {conteudo}
              </Link>
            ) : (
              <button type="button" className="pg-hub__cartao" onClick={() => ir({ s: s.id })}>
                {conteudo}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Links({ links }: { links?: { rotulo: string; href: string }[] }) {
  if (!links?.length) return null;
  return (
    <p className="pg-links">
      {links.map((l) =>
        l.href.startsWith("http") ? (
          <a key={l.href} className="chip" href={l.href} target="_blank" rel="noopener noreferrer">
            {l.rotulo}
          </a>
        ) : (
          <Link key={l.href} prefetch={false} className="chip" href={l.href}>
            {l.rotulo}
          </Link>
        ),
      )}
    </p>
  );
}

function TelaSecao({
  secao, aba, grupo, itemId, ir, tenho,
}: {
  secao: SecaoPg; aba?: AbaPg; grupo?: GrupoPg; itemId?: string; ir: (c: Caminho, substituir?: boolean) => void; tenho: ReadonlySet<string>;
}) {
  const itens = grupo ? grupo.itens : aba?.grupos?.length ? null : aba?.itens ?? [];
  const total = grupo ? grupo.total : aba?.total ?? null;
  const item = itens?.find((i) => i.id === itemId) ?? null;

  return (
    <section className="pg-secao" aria-labelledby="pg-titulo">
      <nav className="pg-migalhas" aria-label="Caminho">
        <button type="button" onClick={() => ir({})}>Progresso</button>
        <span aria-hidden>/</span>
        {grupo ? (
          <>
            <button type="button" onClick={() => ir({ s: secao.id, a: aba?.id })}>{secao.nome}</button>
            <span aria-hidden>/</span>
            <span>{grupo.nome}</span>
          </>
        ) : (
          <span>{secao.nome}</span>
        )}
      </nav>
      <h2 id="pg-titulo" className="pg-titulo">
        <button type="button" className="icone-btn" aria-label="Voltar" onClick={() => ir(grupo ? { s: secao.id, a: aba?.id } : {})}>
          <ChevronLeft size={20} aria-hidden />
        </button>
        {grupo?.nome ?? secao.nome}
      </h2>

      {secao.abas.length > 1 && !grupo && (
        <div className="pg-abas" role="tablist" aria-label={secao.nome}>
          {secao.abas.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={a.id === aba?.id}
              className={`chip ${a.id === aba?.id ? "ativo" : ""}`}
              onClick={() => ir({ s: secao.id, a: a.id }, true)}
            >
              {a.nome}
              {a.total !== null && <small>{fmt(a.total)}</small>}
            </button>
          ))}
        </div>
      )}

      {!grupo && aba?.descricao && <p className="pg-desc">{aba.descricao}</p>}
      {grupo?.descricao && <p className="pg-desc">{grupo.descricao}</p>}

      {!grupo && aba?.grupos?.length ? (
        <>
          <ul className="pg-grupos">
            {aba.grupos.map((g) => {
              const meus = g.itens.filter((i) => tenho.has(i.id)).length;
              const capa = g.itens.find((i) => i.foto)?.foto;
              return (
                <li key={g.id}>
                  <button type="button" className="pg-grupo" onClick={() => ir({ s: secao.id, a: aba.id, g: g.id })}>
                    {capa ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={capa} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <span className="pg-grupo__sem-capa" aria-hidden />
                    )}
                    <span className="pg-grupo__nome">{g.nome}</span>
                    <span className="pg-grupo__conta">
                      {g.total !== null ? `${fmt(g.total)} no jogo` : `${g.itens.length} na lista`}
                      {meus > 0 && <> · <b>{meus} seus</b></>}
                    </span>
                    {g.descricao && <span className="pg-grupo__desc">{g.descricao}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <Links links={aba.links} />
        </>
      ) : (
        <Grade
          itens={itens ?? []}
          total={total}
          selecionado={item}
          tenho={tenho}
          abrir={(i) => ir({ s: secao.id, a: aba?.id, g: grupo?.id, i: i?.id }, Boolean(itemId))}
        />
      )}
      {grupo ? <Links links={grupo.links} /> : !aba?.grupos?.length && <Links links={aba?.links} />}
      <Links links={!grupo ? secao.links : undefined} />
    </section>
  );
}

function Grade({
  itens, total, selecionado, tenho, abrir,
}: {
  itens: ItemPg[]; total: number | null; selecionado: ItemPg | null; tenho: ReadonlySet<string>; abrir: (i: ItemPg | null) => void;
}) {
  const [filtro, setFiltro] = useState<"todos" | "tenho" | "faltam">("todos");
  const meus = itens.filter((i) => tenho.has(i.id)).length;
  const visiveis = useMemo(
    () => itens.filter((i) => (filtro === "tenho" ? tenho.has(i.id) : filtro === "faltam" ? !tenho.has(i.id) : true)),
    [itens, filtro, tenho],
  );
  // Vagas que o jogo mostra e que ainda não temos na lista
  const vagas = filtro === "todos" && total !== null ? Math.max(0, total - itens.length) : 0;

  return (
    <div className={`pg-corpo ${selecionado ? "pg-corpo--aberto" : ""}`}>
      <div className="pg-grade-area">
        <div className="pg-barra">
          <span>
            <b>{meus}</b> de {fmt(Math.max(total ?? 0, itens.length))} {total !== null && itens.length < total ? "(no jogo)" : ""}
          </span>
          <div className="pg-filtro" role="group" aria-label="Mostrar">
            {(
              [
                ["todos", "Todos"],
                ["tenho", "Já tenho"],
                ["faltam", "Faltam"],
              ] as const
            ).map(([f, n]) => (
              <button key={f} type="button" className={`chip ${filtro === f ? "ativo" : ""}`} aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
                {n}
              </button>
            ))}
          </div>
        </div>
        {itens.length === 0 && vagas === 0 && <p className="pg-vazio">Ainda não temos itens desta lista.</p>}
        <ul className="pg-grade">
          {visiveis.map((i) => (
            <li key={i.id}>
              <button
                type="button"
                className={`pg-tile ${selecionado?.id === i.id ? "ativo" : ""} ${tenho.has(i.id) ? "pg-tile--tenho" : ""}`}
                onClick={() => abrir(selecionado?.id === i.id ? null : i)}
                aria-pressed={selecionado?.id === i.id}
              >
                {i.foto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={i.foto} alt="" loading="lazy" decoding="async" />
                ) : (
                  <span className="pg-tile__sem-foto" aria-hidden>{i.nome.slice(0, 1)}</span>
                )}
                <span className="pg-tile__nome">{i.nome}</span>
                {tenho.has(i.id) && (
                  <span className="pg-tile__ok" aria-label="Já tenho">
                    <Check size={14} aria-hidden />
                  </span>
                )}
              </button>
            </li>
          ))}
          {Array.from({ length: Math.min(vagas, 200) }, (_, k) => (
            <li key={`v${k}`}>
              <div className="pg-tile pg-tile--vaga" title="Item do jogo que ainda não está na nossa lista">
                <Lock size={16} aria-hidden />
              </div>
            </li>
          ))}
        </ul>
        {vagas > 0 && (
          <p className="pg-nota">
            Cadeados: itens que o jogo conta nesta lista e que ainda não identificamos. Vamos completando conforme a galera descobre.
          </p>
        )}
      </div>
      {selecionado && <Detalhe item={selecionado} tenho={tenho.has(selecionado.id)} fechar={() => abrir(null)} />}
    </div>
  );
}

function Detalhe({ item, tenho, fechar }: { item: ItemPg; tenho: boolean; fechar: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [fechar]);
  return (
    <aside className="pg-detalhe" aria-label={item.nome}>
      <button type="button" className="icone-btn pg-detalhe__fechar" aria-label="Fechar" onClick={fechar}>
        <X size={18} aria-hidden />
      </button>
      {item.foto && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="pg-detalhe__foto" src={item.foto} alt={item.nome} decoding="async" />
      )}
      <h3>{item.nome}</h3>
      {item.ultimate && <p className="pg-selo">Recompensa da Ultimate Edition</p>}
      {item.descricao && <p>{item.descricao}</p>}
      {item.stats?.length ? (
        <dl className="pg-stats">
          {item.stats.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                <span className="pg-stats__barra" aria-hidden>
                  <span style={{ width: `${Math.max(0, Math.min(10, v)) * 10}%` }} />
                </span>
                <b>{v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}</b>
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {item.nivelCorrida && (
        <p className="pg-nivel">
          Nível de corrida: <b>{item.nivelCorrida[0]}</b> off-road · <b>{item.nivelCorrida[1]}</b> asfalto
        </p>
      )}
      {item.campos?.length ? (
        <dl className="pg-campos">
          {item.campos.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <button type="button" className={`chip ${tenho ? "ativo" : ""}`} aria-pressed={tenho} onClick={() => colecaoJogo.definir(item.id, !tenho)}>
        <Check size={14} aria-hidden /> {tenho ? "Já tenho" : "Marcar: já tenho"}
      </button>
      <Links links={item.links} />
      <p className="pg-origem">{item.origem === "jogo" ? "Nome e descrição como aparecem no menu do jogo." : "Dados da Rota Leonida (fontes no rodapé)."}</p>
    </aside>
  );
}
