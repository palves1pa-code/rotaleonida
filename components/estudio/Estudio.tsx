"use client";
// Estúdio: páginas com várias ferramentas (Oficina, Armeiro, Outfit) mostram tudo o que existe logo no topo,
// em cartões que funcionam como abas. Trocar de aba não recarrega a página e não exige rolar até o fim.
// A aba fica na URL (?aba=) para dar para compartilhar; todas as seções continuam no HTML (bom para o Google).
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { evento } from "@/lib/eventos";

export interface AbaEstudio {
  id: string;
  rotulo: string;
  desc: string;
  icone: ReactNode;
  /** número ou selo curto no canto do cartão */
  conta?: string;
  /** leva para outra página em vez de abrir uma aba */
  href?: string;
}

/** outras partes da página podem pedir para trocar de aba (ex.: "usar este look" volta para o montador) */
export const abrirAba = (id: string) => window.dispatchEvent(new CustomEvent("estudio:aba", { detail: id }));

export function Estudio({ pagina, abas, paineis }: { pagina: string; abas: AbaEstudio[]; paineis: Record<string, ReactNode> }) {
  const internas = abas.filter((a) => !a.href);
  const [ativa, setAtiva] = useState(internas[0]?.id);
  const [fixa, setFixa] = useState(false);
  const hub = useRef<HTMLDivElement>(null);
  const topo = useRef<HTMLDivElement>(null);

  const trocar = useCallback(
    (id: string, rolar: boolean) => {
      if (!internas.some((a) => a.id === id)) return;
      setAtiva(id);
      const url = new URL(window.location.href);
      if (id === internas[0].id) url.searchParams.delete("aba");
      else url.searchParams.set("aba", id);
      history.replaceState(history.state, "", url.pathname + url.search + url.hash);
      // se o usuário já passou do hub, volta para o começo do conteúdo da aba
      if (rolar && topo.current && topo.current.getBoundingClientRect().top < 0)
        topo.current.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [internas],
  );

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("aba");
    if (id) trocar(id, false);
    const ouvir = (e: Event) => trocar((e as CustomEvent<string>).detail, false);
    window.addEventListener("estudio:aba", ouvir);
    return () => window.removeEventListener("estudio:aba", ouvir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // barra compacta fixa quando os cartões saem da tela
  useEffect(() => {
    if (!hub.current) return;
    const io = new IntersectionObserver(([e]) => setFixa(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(hub.current);
    return () => io.disconnect();
  }, []);

  const clicar = (a: AbaEstudio, rolar: boolean) => {
    evento("estudio_aba", { pagina, aba: a.id });
    if (!a.href) trocar(a.id, rolar);
  };

  const cartao = (a: AbaEstudio, compacto: boolean) => {
    const conteudo = (
      <>
        <span className="estudio-cartao__icone" aria-hidden>
          {a.icone}
        </span>
        <span className="estudio-cartao__texto">
          <b>
            {a.rotulo}
            {a.href && <ArrowUpRight size={14} aria-hidden />}
          </b>
          {!compacto && <small>{a.desc}</small>}
        </span>
        {!compacto && a.conta && <span className="estudio-cartao__conta">{a.conta}</span>}
      </>
    );
    const classe = `estudio-cartao ${compacto ? "estudio-cartao--compacto" : ""} ${a.href ? "estudio-cartao--link" : ""}`;
    return a.href ? (
      <Link prefetch={false} key={a.id} href={a.href} className={classe} onClick={() => clicar(a, false)}>
        {conteudo}
      </Link>
    ) : (
      <button
        key={a.id}
        type="button"
        role="tab"
        aria-selected={ativa === a.id}
        aria-controls={`painel-${a.id}`}
        className={classe}
        onClick={() => clicar(a, compacto)}
      >
        {conteudo}
      </button>
    );
  };

  return (
    <div className="estudio">
      <div ref={hub} className="estudio-hub" role="tablist" aria-label="Ferramentas desta página">
        {abas.map((a) => cartao(a, false))}
      </div>
      <div className={`estudio-barra ${fixa ? "visivel" : ""}`} role="tablist" aria-label="Ferramentas desta página" inert={!fixa}>
        {abas.map((a) => cartao(a, true))}
      </div>
      <div ref={topo} className="estudio-ancora" />
      {internas.map((a) => (
        <section key={a.id} id={`painel-${a.id}`} role="tabpanel" aria-label={a.rotulo} hidden={ativa !== a.id} className="estudio-painel">
          {paineis[a.id]}
        </section>
      ))}
    </div>
  );
}
