"use client";

import { useState } from "react";
import { AlertTriangle, Check, CheckCheck, ChevronDown, ChevronRight, Eye, EyeOff, Lock, MapPin } from "lucide-react";
import {
  capituloPeloProgresso,
  definirSemSpoiler,
  emOrdem,
  proximaMissao,
  TERMINEI,
  useSemSpoiler,
  type DadosMissoes,
  type Missao,
  type Perdivel,
} from "@/lib/missoes-cliente";
import { progresso } from "@/lib/progresso";

interface Props {
  dados: DadosMissoes | null;
  concluidas: ReadonlySet<string>;
  onAbrirMissao(id: string): void;
}

const NOME_CAP = (n: number) => (n === 0 ? "Prólogo" : `Capítulo ${["", "I", "II", "III", "IV", "V"][n]}`);

export function PainelHistoria({ dados, concluidas, onAbrirMissao }: Props) {
  const semSpoiler = useSemSpoiler();
  // missões com detalhes abertos, missões futuras reveladas (spoiler aceito) e capítulos abertos/revelados
  const [abertas, setAbertas] = useState<Set<string>>(new Set());
  const [reveladas, setReveladas] = useState<Set<string>>(new Set());
  const [capsAbertos, setCapsAbertos] = useState<Set<number>>(new Set());
  const [capsRevelados, setCapsRevelados] = useState<Set<number>>(new Set());
  if (!dados) return <p className="dica">Carregando a história…</p>;

  const ordem = emOrdem(dados.principais);
  const proxima = proximaMissao(dados.principais, concluidas);
  const atual = semSpoiler ? capituloPeloProgresso(dados.principais, concluidas) : TERMINEI;
  const feitas = ordem.filter((m) => concluidas.has(m.id)).length;
  const alternar = <T,>(set: Set<T>, v: T) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v);
    else n.add(v);
    return n;
  };
  const revelar = (id: string) => {
    if (confirm("Ver esta missão? O nome e o resumo podem ter spoiler da história.")) {
      setReveladas(new Set(reveladas).add(id));
      setAbertas(new Set(abertas).add(id));
    }
  };

  const linha = (m: Missao, n: number) => {
    const feita = concluidas.has(m.id);
    const ehProxima = m.id === proxima?.id;
    // sem spoiler: missões depois da próxima ficam ocultas até o jogador aceitar o spoiler
    const oculta = semSpoiler && !feita && !ehProxima && !reveladas.has(m.id) && m.capitulo !== null;
    const aberta = ehProxima || abertas.has(m.id);
    if (oculta) {
      return (
        <li key={m.id} className="missao missao-oculta">
          <span className="caixa caixa-vazia" aria-hidden />
          <button className="spoiler" onClick={() => revelar(m.id)}>
            <Lock size={14} aria-hidden /> Missão {n}: toque para ver (spoiler)
          </button>
        </li>
      );
    }
    return (
      <li key={m.id} className={`missao ${ehProxima && semSpoiler ? "missao-proxima" : ""} ${feita ? "missao-feita" : ""}`}>
        <button
          className={`caixa ${feita ? "marcada" : ""}`}
          onClick={() => progresso.definir(m.id, !feita)}
          aria-pressed={feita}
          aria-label={`Marcar ${m.titulo} como concluída`}
        >
          {feita && <Check size={14} strokeWidth={3} />}
        </button>
        <div className="missao-texto">
          {ehProxima && semSpoiler && <span className="rotulo-placa">Próxima missão</span>}
          <div className="missao-cabeca">
            <button className="missao-titulo" onClick={() => onAbrirMissao(m.id)}>
              {m.titulo}
            </button>
            {!ehProxima && (
              <button
                className="icone-btn missao-expandir"
                onClick={() => setAbertas(alternar(abertas, m.id))}
                aria-expanded={aberta}
                aria-label={aberta ? "Recolher detalhes" : "Ver detalhes"}
              >
                {aberta ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
            )}
          </div>
          {aberta && (
            <>
              {m.original !== m.titulo && <span className="titulo-original">{m.original}</span>}
              {m.edicao && <span className="selo-edicao">{m.edicao}</span>}
              {m.resumo && <p>{m.resumo}</p>}
              {(m.perdiveis?.length ?? 0) > 0 && <ListaPerdiveis itens={m.perdiveis!} />}
              {m.locais.length > 0 && (
                <button className="missao-local" onClick={() => onAbrirMissao(m.id)}>
                  <MapPin size={14} aria-hidden />
                  {m.locais.map((l) => l.nome + (l.aproximado ? " (área)" : "")).join(" · ")}
                </button>
              )}
            </>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="historia">
      <button
        className={`btn btn-sem-spoiler ${semSpoiler ? "btn-principal" : ""}`}
        aria-pressed={semSpoiler}
        onClick={() => definirSemSpoiler(!semSpoiler)}
      >
        {semSpoiler ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
        Sem spoiler: {semSpoiler ? "ligado" : "desligado"}
      </button>
      <p className="dica">
        {semSpoiler
          ? "Marque cada missão ao concluir: a próxima aparece na hora, aqui e no mapa. Desligue para ver a história inteira."
          : "Mostrando a história inteira, com spoilers."}{" "}
        {feitas} de {ordem.length} concluídas.
      </p>

      {dados.capitulos.map((c) => {
        const missoes = ordem.filter((m) => m.capitulo === c.numero);
        const faltam = missoes.filter((m) => !concluidas.has(m.id));
        const feitasCap = missoes.length - faltam.length;
        const nome = NOME_CAP(c.numero);
        if (c.numero > atual && !capsRevelados.has(c.numero)) {
          return (
            <section key={c.numero} className="capitulo bloqueado">
              <h3>
                <Lock size={16} aria-hidden /> {nome}
              </h3>
              <p className="dica">{missoes.length} missões ocultas para não dar spoiler.</p>
              <button
                className="chip chip-mini"
                onClick={() =>
                  confirm(`Ver as missões do ${nome}? Os nomes podem ter spoiler.`) &&
                  setCapsRevelados(new Set(capsRevelados).add(c.numero))
                }
              >
                <Eye size={14} aria-hidden /> Ver mesmo assim
              </button>
            </section>
          );
        }
        const concluido = missoes.length > 0 && faltam.length === 0;
        if (concluido && !capsAbertos.has(c.numero)) {
          return (
            <section key={c.numero} className="capitulo capitulo-concluido">
              <button className="capitulo-resumo" onClick={() => setCapsAbertos(alternar(capsAbertos, c.numero))} aria-expanded={false}>
                <Check size={16} aria-hidden /> <b>{c.titulo}</b>
                <small className="capitulo-contagem">
                  concluído · {feitasCap}/{missoes.length}
                </small>
                <ChevronRight size={16} aria-hidden />
              </button>
            </section>
          );
        }
        const semDetalhes = missoes.every((m) => !m.resumo);
        const perdiveis = [...(c.perdiveis ?? []), ...missoes.filter((m) => concluidas.has(m.id) || m.id === proxima?.id).flatMap((m) => m.perdiveis ?? [])];
        return (
          <section key={c.numero} className="capitulo">
            <h3>
              {concluido ? (
                <button className="capitulo-resumo" onClick={() => setCapsAbertos(alternar(capsAbertos, c.numero))} aria-expanded>
                  <Check size={16} aria-hidden /> {c.titulo} <ChevronDown size={16} aria-hidden />
                </button>
              ) : (
                c.titulo
              )}
              {missoes.length > 0 && (
                <small className="capitulo-contagem">
                  {feitasCap}/{missoes.length}
                </small>
              )}
            </h3>
            {c.original && !c.titulo.endsWith(c.original) && <span className="titulo-original">{c.original}</span>}
            {c.resumo && !concluido && <p className="dica">{c.resumo}</p>}
            {semDetalhes && (
              <p className="aviso-dados">
                Por enquanto só temos os nomes das missões deste capítulo. A ordem e os detalhes ainda não foram confirmados
                pelas nossas fontes.
              </p>
            )}
            {!concluido && (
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
            )}
            <ul>{missoes.map((m, i) => linha(m, i + 1))}</ul>
            {semSpoiler && faltam.length > 0 && c.numero === atual && (
              <button
                className="chip chip-mini"
                onClick={() =>
                  confirm(`Marcar todas as missões do ${nome} como concluídas?`) &&
                  faltam.forEach((m) => progresso.definir(m.id, true))
                }
              >
                <CheckCheck size={14} aria-hidden /> Já terminei o {nome}
              </button>
            )}
          </section>
        );
      })}

      {dados.secundarias.length > 0 && (
        <section className="capitulo">
          <h3>Missões secundárias</h3>
          <ul>{dados.secundarias.map((m, i) => linha(m, i + 1))}</ul>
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
