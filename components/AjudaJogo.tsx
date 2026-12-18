"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dados from "@/data/ajuda-jogo.json";

type Item = {
  id: string;
  titulo: string;
  texto: string[];
  dica?: string;
  links?: { texto: string; href: string }[];
};
type Aba = { id: string; nome: string; grupos: { nome: string; itens: Item[] }[] };

const ABAS = dados.abas as Aba[];
const COM_CONTEUDO = ABAS.filter((a) => a.grupos.length);

/** Painel no estilo do menu Ajuda do jogo: abas em cima, tópicos à esquerda, explicação à direita. */
export function AjudaJogo() {
  const [abaId, setAbaId] = useState(COM_CONTEUDO[0].id);
  const aba = ABAS.find((a) => a.id === abaId)!;
  const itensDaAba = aba.grupos.flatMap((g) => g.itens);
  const [itemId, setItemId] = useState(itensDaAba[0].id);
  const item = itensDaAba.find((i) => i.id === itemId) ?? itensDaAba[0];
  const detalhe = useRef<HTMLDivElement>(null);

  // Link direto: /perguntas-frequentes#ajuda-slim-jim abre o tópico certo
  useEffect(() => {
    const id = decodeURIComponent(location.hash.replace(/^#ajuda-/, ""));
    const a = ABAS.find((x) => x.grupos.some((g) => g.itens.some((i) => i.id === id)));
    if (a) {
      setAbaId(a.id);
      setItemId(id);
    }
  }, []);

  const trocarAba = (id: string) => {
    const a = ABAS.find((x) => x.id === id)!;
    setAbaId(id);
    setItemId(a.grupos[0].itens[0].id);
  };
  const andar = (passo: number) => {
    const i = COM_CONTEUDO.findIndex((a) => a.id === abaId);
    trocarAba(COM_CONTEUDO[(i + passo + COM_CONTEUDO.length) % COM_CONTEUDO.length].id);
  };
  const escolher = (id: string) => {
    setItemId(id);
    history.replaceState(null, "", `#ajuda-${id}`);
    if (window.matchMedia("(max-width: 760px)").matches) detalhe.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="ajuda-jogo" id="ajuda-do-jogo" aria-labelledby="ajuda-jogo-titulo">
      <div className="ajuda-jogo__topo">
        <h2 id="ajuda-jogo-titulo">Ajuda</h2>
        <span className="ajuda-jogo__onde">No jogo: Pausa &gt; Ajuda</span>
      </div>
      <div className="ajuda-jogo__abas" role="tablist" aria-label="Abas da Ajuda">
        <button type="button" className="ajuda-jogo__tecla" onClick={() => andar(-1)} aria-label="Aba anterior">
          L1
        </button>
        {ABAS.map((a) => {
          const vazia = !a.grupos.length;
          return (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={a.id === abaId}
              disabled={vazia}
              title={vazia ? "Ainda não resumimos esta aba" : undefined}
              className="ajuda-jogo__aba"
              onClick={() => trocarAba(a.id)}
            >
              {a.nome}
            </button>
          );
        })}
        <button type="button" className="ajuda-jogo__tecla" onClick={() => andar(1)} aria-label="Próxima aba">
          R1
        </button>
      </div>

      <div className="ajuda-jogo__corpo" role="tabpanel" aria-label={aba.nome}>
        <nav className="ajuda-jogo__lista" aria-label={`Tópicos de ${aba.nome}`}>
          {aba.grupos.map((g) => (
            <div key={g.nome}>
              <h3>{g.nome}</h3>
              <ul>
                {g.itens.map((i) => (
                  <li key={i.id}>
                    <button type="button" aria-current={i.id === item.id} onClick={() => escolher(i.id)}>
                      {i.titulo}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="ajuda-jogo__detalhe" ref={detalhe} aria-live="polite">
          <h3>{item.titulo}</h3>
          {item.texto.map((t) => (
            <p key={t}>{t}</p>
          ))}
          {item.dica && (
            <p className="ajuda-jogo__dica">
              <b>Dica:</b> {item.dica}
            </p>
          )}
          {item.links && (
            <p className="filtros">
              {item.links.map((l) => (
                <Link prefetch={false} key={l.href} className="chip chip-mini" href={l.href}>
                  {l.texto}
                </Link>
              ))}
            </p>
          )}
        </div>
      </div>
      <p className="ajuda-jogo__nota">
        Resumo com as nossas palavras do menu Ajuda do jogo. Tópicos que só dizem “continue a história” ficaram de fora para não dar spoiler.
      </p>
    </section>
  );
}

