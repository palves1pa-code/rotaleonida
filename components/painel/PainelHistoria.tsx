"use client";

import { useState } from "react";
import { AlertTriangle, Check, EyeOff, Lock, MapPin } from "lucide-react";
import { definirCapitulo, TERMINEI, useCapitulo, visivel, type DadosMissoes, type Missao, type Perdivel } from "@/lib/missoes-cliente";
import { progresso } from "@/lib/progresso";

interface Props {
  dados: DadosMissoes | null;
  concluidas: ReadonlySet<string>;
  onAbrirMissao(id: string): void;
}

export function PainelHistoria({ dados, concluidas, onAbrirMissao }: Props) {
  const capitulo = useCapitulo();
  const [verSpoiler, setVerSpoiler] = useState<Set<string>>(new Set());
  if (!dados) return <p className="dica">Carregando a história…</p>;

  const total = dados.principais.filter((m) => visivel(m, capitulo));
  const feitas = total.filter((m) => concluidas.has(m.id)).length;

  const linha = (m: Missao) => {
    const feita = concluidas.has(m.id);
    const escondido = m.spoiler && !verSpoiler.has(m.id) && !feita;
    return (
      <li key={m.id} className="missao">
        <button
          className={`caixa ${feita ? "marcada" : ""}`}
          onClick={() => progresso.definir(m.id, !feita)}
          aria-pressed={feita}
          aria-label={`Marcar ${m.titulo} como concluída`}
        >
          {feita && <Check size={14} strokeWidth={3} />}
        </button>
        <div className="missao-texto">
          <button className="missao-titulo" onClick={() => onAbrirMissao(m.id)}>
            {m.titulo}
          </button>
          {m.original !== m.titulo && <span className="titulo-original">{m.original}</span>}
          {m.edicao && <span className="selo-edicao">{m.edicao}</span>}
          {m.resumo &&
            (escondido ? (
              <button className="spoiler" onClick={() => setVerSpoiler(new Set(verSpoiler).add(m.id))}>
                <EyeOff size={14} aria-hidden /> Resumo com spoiler: toque para ver
              </button>
            ) : (
              <p>{m.resumo}</p>
            ))}
          {(m.perdiveis?.length ?? 0) > 0 && !escondido && <ListaPerdiveis itens={m.perdiveis!} />}
          {m.locais.length > 0 && (
            <button className="missao-local" onClick={() => onAbrirMissao(m.id)}>
              <MapPin size={14} aria-hidden />
              {m.locais.map((l) => l.nome + (l.aproximado ? " (área)" : "")).join(" · ")}
            </button>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="historia">
      <label className="seletor-capitulo">
        <span className="rotulo-placa">Anti-spoiler: estou no</span>
        <select value={capitulo} onChange={(e) => definirCapitulo(Number(e.target.value))}>
          {dados.capitulos.map((c) => (
            <option key={c.numero} value={c.numero}>
              {c.numero === 0 ? "Prólogo" : `Capítulo ${["", "I", "II", "III", "IV", "V"][c.numero]}`}
            </option>
          ))}
          <option value={TERMINEI}>Terminei a história</option>
        </select>
      </label>
      <p className="dica">
        Missões de capítulos posteriores ficam ocultas, inclusive no mapa. {feitas} de {total.length} concluídas.
      </p>

      {dados.capitulos.map((c) => {
        const missoes = dados.principais.filter((m) => m.capitulo === c.numero);
        if (c.numero > capitulo) {
          return (
            <section key={c.numero} className="capitulo bloqueado">
              <h3>
                <Lock size={16} aria-hidden /> {c.numero === 0 ? "Prólogo" : `Capítulo ${["", "I", "II", "III", "IV", "V"][c.numero]}`}
              </h3>
              <p className="dica">{missoes.length} missões ocultas para não dar spoiler.</p>
            </section>
          );
        }
        const semDetalhes = missoes.every((m) => !m.resumo);
        const feitasCap = missoes.filter((m) => concluidas.has(m.id)).length;
        const perdiveis = [...(c.perdiveis ?? []), ...missoes.flatMap((m) => m.perdiveis ?? [])];
        return (
          <section key={c.numero} className="capitulo">
            <h3>
              {c.titulo}
              {missoes.length > 0 && (
                <small className="capitulo-contagem">
                  {feitasCap}/{missoes.length}
                </small>
              )}
            </h3>
            {c.original && !c.titulo.endsWith(c.original) && <span className="titulo-original">{c.original}</span>}
            {c.resumo && <p className="dica">{c.resumo}</p>}
            {semDetalhes && (
              <p className="aviso-dados">
                Por enquanto só temos os nomes das missões deste capítulo. A ordem e os detalhes ainda não foram confirmados
                pelas nossas fontes.
              </p>
            )}
            <div className={`perdiveis ${perdiveis.length ? "tem" : ""}`}>
              <span className="rotulo-placa">
                <AlertTriangle size={14} aria-hidden /> Perdíveis deste capítulo
              </span>
              {perdiveis.length ? (
                <ListaPerdiveis itens={perdiveis} />
              ) : (
                <p className="dica">
                  Nenhum perdível confirmado pelas nossas fontes até agora. Quando houver, aparece aqui, antes de você avançar.
                </p>
              )}
            </div>
            <ul>{missoes.map(linha)}</ul>
          </section>
        );
      })}

      {dados.secundarias.length > 0 && (
        <section className="capitulo">
          <h3>Missões secundárias</h3>
          <ul>{dados.secundarias.map(linha)}</ul>
        </section>
      )}

      <p className="fonte-dados">
        Títulos traduzidos pela Rota Leonida; o nome oficial no jogo em português pode ser diferente. O original em
        inglês aparece abaixo de cada título.
      </p>
      <p className="fonte-dados">
        Missões e resumos: <a href={dados.fonte.url} target="_blank" rel="noopener noreferrer">{dados.fonte.nome}</a> ({dados.fonte.licenca}),
        traduzidos e adaptados.
      </p>
    </div>
  );
}

function ListaPerdiveis({ itens }: { itens: Perdivel[] }) {
  return (
    <ul className="lista-perdiveis">
      {itens.map((p) => (
        <li key={p.texto}>
          <AlertTriangle size={14} aria-hidden /> {p.texto}{" "}
          <a href={p.fonte.url} target="_blank" rel="noopener noreferrer">
            ({p.fonte.nome})
          </a>
        </li>
      ))}
    </ul>
  );
}
