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
import { conta } from "@/lib/passe";
import { evento } from "@/lib/eventos";
import { useIdioma, useT } from "@/lib/idioma";

type T = ReturnType<typeof useT>;

interface Props {
  dados: DadosMissoes | null;
  concluidas: ReadonlySet<string>;
  onAbrirMissao(id: string): void;
}

const GRUPOS_SEC: [NonNullable<Missao["tipo"]>, string][] = [
  ["opcional", "Opcionais da história"],
  ["estranhos", "Strangers & Freaks e outras"],
];

const NOME_CAP = (n: number, t: T) =>
  n === 0 ? t("Prólogo") : t("Capítulo {n}", { n: ["", "I", "II", "III", "IV", "V"][n] });

export function PainelHistoria({ dados, concluidas, onAbrirMissao }: Props) {
  const t = useT();
  const idioma = useIdioma();
  const semSpoiler = useSemSpoiler();
  // missões com detalhes abertos, missões futuras reveladas (spoiler aceito) e capítulos abertos/revelados
  const [abertas, setAbertas] = useState<Set<string>>(new Set());
  const [reveladas, setReveladas] = useState<Set<string>>(new Set());
  const [capsAbertos, setCapsAbertos] = useState<Set<number>>(new Set());
  const [capsRevelados, setCapsRevelados] = useState<Set<number>>(new Set());
  const [secAbertas, setSecAbertas] = useState<Set<number>>(new Set());
  if (!dados) return <p className="dica">{t("Carregando a história…")}</p>;

  const ordem = emOrdem(dados.principais);
  const proxima = proximaMissao(dados.principais, concluidas);
  const atual = semSpoiler ? capituloPeloProgresso(dados.principais, concluidas) : TERMINEI;
  const feitas = ordem.filter((m) => concluidas.has(m.id)).length;
  const posicao = new Map(ordem.map((m, i) => [m.id, i]));
  const posProxima = proxima ? (posicao.get(proxima.id) ?? -1) : Infinity;
  const pontosSemRetorno = new Set(dados.capitulos.map((c) => c.pontoSemRetorno).filter(Boolean));
  const alternar = <T,>(set: Set<T>, v: T) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v);
    else n.add(v);
    return n;
  };
  const revelar = (id: string) => {
    if (confirm(t("Ver esta missão? O nome e o resumo podem ter spoiler da história."))) {
      setReveladas(new Set(reveladas).add(id));
      setAbertas(new Set(abertas).add(id));
    }
  };

  const linha = (m: Missao, n: number) => {
    const feita = concluidas.has(m.id);
    const ehProxima = m.id === proxima?.id;
    // sem spoiler: missões principais depois da próxima ficam ocultas até o jogador aceitar o spoiler
    // (secundárias não entram aqui: elas só aparecem dentro de capítulos já liberados)
    const pos = posicao.get(m.id);
    const oculta =
      semSpoiler && pos !== undefined && pos > posProxima && !feita && !reveladas.has(m.id) && m.capitulo !== null;
    const aberta = ehProxima || abertas.has(m.id);
    if (oculta) {
      return (
        <li key={m.id} className="missao missao-oculta">
          <span className="caixa caixa-vazia" aria-hidden />
          <button className="spoiler" onClick={() => revelar(m.id)}>
            <Lock size={14} aria-hidden /> {t("Missão {n}: toque para ver (spoiler)", { n })}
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
          aria-label={t("Marcar {nome} como concluída", { nome: idioma === "pt" ? m.titulo : m.original })}
        >
          {feita && <Check size={14} strokeWidth={3} />}
        </button>
        <div className="missao-texto">
          {ehProxima && semSpoiler && <span className="rotulo-placa">{t("Próxima missão")}</span>}
          <div className="missao-cabeca">
            <button className="missao-titulo" onClick={() => onAbrirMissao(m.id)}>
              {idioma === "pt" ? m.titulo : m.original}
            </button>
            {m.tipo === "tarefa" && <span className="selo-tipo">{t("Tarefa")}</span>}
            {m.perdivel && (
              <span className="selo-tipo selo-perdivel">
                <AlertTriangle size={12} aria-hidden /> {t("Perdível")}
              </span>
            )}
            {!ehProxima && (
              <button
                className="icone-btn missao-expandir"
                onClick={() => setAbertas(alternar(abertas, m.id))}
                aria-expanded={aberta}
                aria-label={aberta ? t("Recolher detalhes") : t("Ver detalhes")}
              >
                {aberta ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
            )}
          </div>
          {aberta && (
            <>
              {idioma === "pt" && m.original !== m.titulo && <span className="titulo-original">{m.original}</span>}
              {m.edicao && <span className="selo-edicao">{m.edicao}</span>}
              {m.resumo && <p>{m.resumo}</p>}
              {m.contato && <p className="missao-contato">{t("Contato: {nome}", { nome: m.contato })}</p>}
              {m.escolha && (
                <p className="selos">
                  <span className="selo-escolha">
                    {t("Escolha:")} {m.escolha}
                  </span>
                </p>
              )}
              {pontosSemRetorno.has(m.id) && !feita && (
                <p className="aviso-dados">
                  <AlertTriangle size={14} aria-hidden />{" "}
                  {t("Ponto sem retorno: faça os perdíveis do capítulo antes de começar esta missão.")}
                </p>
              )}
              {(m.perdiveis?.length ?? 0) > 0 && <ListaPerdiveis itens={m.perdiveis!} />}
              {m.locais.length > 0 && (
                <button className="missao-local" onClick={() => onAbrirMissao(m.id)}>
                  <MapPin size={14} aria-hidden />
                  {m.locais.map((l) => l.nome + (l.aproximado ? ` ${t("(área)")}` : "")).join(" · ")}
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
        {semSpoiler ? t("Sem spoiler: ligado") : t("Sem spoiler: desligado")}
      </button>
      <p className="dica">
        {semSpoiler
          ? t("Marque cada missão ao concluir: a próxima aparece na hora, aqui e no mapa. Desligue para ver a história inteira.")
          : t("Mostrando a história inteira, com spoilers.")}{" "}
        {t("{feitas} de {total} concluídas.", { feitas, total: ordem.length })}{" "}
        <a href="/sessao">{t("Planejar a sessão de hoje →")}</a>
      </p>

      <EmQueCapitulo
        capitulos={dados.capitulos.map((c) => c.numero)}
        atual={capituloPeloProgresso(dados.principais, concluidas)}
        onEscolher={(n) => {
          const antes = ordem.filter((m) => m.capitulo !== null && m.capitulo < n && !concluidas.has(m.id)).map((m) => m.id);
          const nome = n === TERMINEI ? t("o fim da história") : NOME_CAP(n, t);
          if (!antes.length) return;
          if (!confirm(t("Marcar como concluídas as {n} missões principais antes de {capitulo}?", { n: antes.length, capitulo: nome }))) return;
          if (conta.exigir("progresso")) return;
          progresso.substituir([...progresso.ler(), ...antes]);
          evento("capitulo_escolhido", { capitulo: n });
        }}
        t={t}
      />

      {dados.capitulos.map((c) => {
        const missoes = ordem.filter((m) => m.capitulo === c.numero);
        const faltam = missoes.filter((m) => !concluidas.has(m.id));
        const feitasCap = missoes.length - faltam.length;
        const nome = NOME_CAP(c.numero, t);
        const titulo = t(c.titulo);
        if (c.numero > atual && !capsRevelados.has(c.numero)) {
          return (
            <section key={c.numero} className="capitulo bloqueado">
              <h3>
                <Lock size={16} aria-hidden /> {nome}
              </h3>
              <p className="dica">{t("{n} missões ocultas para não dar spoiler.", { n: missoes.length })}</p>
              <button
                className="chip chip-mini"
                onClick={() =>
                  confirm(t("Ver as missões do {capitulo}? Os nomes podem ter spoiler.", { capitulo: nome })) &&
                  setCapsRevelados(new Set(capsRevelados).add(c.numero))
                }
              >
                <Eye size={14} aria-hidden /> {t("Ver mesmo assim")}
              </button>
            </section>
          );
        }
        const concluido = missoes.length > 0 && faltam.length === 0;
        if (concluido && !capsAbertos.has(c.numero)) {
          return (
            <section key={c.numero} className="capitulo capitulo-concluido">
              <button className="capitulo-resumo" onClick={() => setCapsAbertos(alternar(capsAbertos, c.numero))} aria-expanded={false}>
                <Check size={16} aria-hidden /> <b>{titulo}</b>
                <small className="capitulo-contagem">
                  {t("concluído")} · {feitasCap}/{missoes.length}
                </small>
                <ChevronRight size={16} aria-hidden />
              </button>
            </section>
          );
        }
        const semDetalhes = missoes.every((m) => !m.resumo);
        const secs = dados.secundarias.filter((m) => m.capitulo === c.numero);
        const perdiveis = [...(c.perdiveis ?? []), ...missoes.filter((m) => concluidas.has(m.id) || m.id === proxima?.id).flatMap((m) => m.perdiveis ?? [])];
        return (
          <section key={c.numero} className="capitulo">
            <h3>
              {concluido ? (
                <button className="capitulo-resumo" onClick={() => setCapsAbertos(alternar(capsAbertos, c.numero))} aria-expanded>
                  <Check size={16} aria-hidden /> {titulo} <ChevronDown size={16} aria-hidden />
                </button>
              ) : (
                titulo
              )}
              {missoes.length > 0 && (
                <small className="capitulo-contagem">
                  {feitasCap}/{missoes.length}
                </small>
              )}
            </h3>
            {c.original && !titulo.endsWith(c.original) && <span className="titulo-original">{c.original}</span>}
            {c.resumo && !concluido && <p className="dica">{t(c.resumo)}</p>}
            {semDetalhes && (
              <p className="aviso-dados">
                {t(
                  "Por enquanto só temos os nomes das missões deste capítulo. A ordem e os detalhes ainda não foram confirmados pelas nossas fontes.",
                )}
              </p>
            )}
            {!concluido && (
              <div className={`perdiveis ${perdiveis.length ? "tem" : ""}`}>
                <span className="rotulo-placa">
                  <AlertTriangle size={14} aria-hidden /> {t("Perdíveis deste capítulo")}
                </span>
                {perdiveis.length ? (
                  <ListaPerdiveis itens={perdiveis} />
                ) : (
                  <p className="dica">
                    {t(
                      "Nenhum perdível confirmado pelas nossas fontes até agora. Quando houver, aparece aqui, antes de você avançar.",
                    )}
                  </p>
                )}
              </div>
            )}
            <ul>{missoes.map((m, i) => linha(m, i + 1))}</ul>
            {secs.length > 0 && (
              <div className="secundarias-cap">
                <button
                  className="chip chip-mini"
                  onClick={() => setSecAbertas(alternar(secAbertas, c.numero))}
                  aria-expanded={secAbertas.has(c.numero)}
                >
                  {secAbertas.has(c.numero) ? <ChevronDown size={14} aria-hidden /> : <ChevronRight size={14} aria-hidden />}
                  {t("Missões secundárias deste capítulo")} ({secs.filter((m) => concluidas.has(m.id)).length}/{secs.length})
                </button>
                {secAbertas.has(c.numero) &&
                  GRUPOS_SEC.map(([tipo, rotulo]) => {
                    const grupo = secs.filter((m) => (m.tipo ?? "estranhos") === tipo);
                    if (!grupo.length) return null;
                    return (
                      <div key={tipo}>
                        <h4 className="rotulo-placa secundarias-grupo">{t(rotulo)}</h4>
                        <ul>{grupo.map((m, i) => linha(m, i + 1))}</ul>
                      </div>
                    );
                  })}
              </div>
            )}
            {semSpoiler && faltam.length > 0 && c.numero === atual && (
              <button
                className="chip chip-mini"
                onClick={() =>
                  confirm(t("Marcar todas as missões do {capitulo} como concluídas?", { capitulo: nome })) &&
                  faltam.forEach((m) => progresso.definir(m.id, true))
                }
              >
                <CheckCheck size={14} aria-hidden /> {t("Já terminei o {capitulo}", { capitulo: nome })}
              </button>
            )}
          </section>
        );
      })}

      {dados.secundarias.some((m) => m.capitulo === null) && (
        <section className="capitulo">
          <h3>{t("Missões secundárias")}</h3>
          <ul>{dados.secundarias.filter((m) => m.capitulo === null).map((m, i) => linha(m, i + 1))}</ul>
        </section>
      )}

      <p className="fonte-dados">
        {t(
          "Títulos traduzidos pela Rota Leonida; o nome oficial no jogo em português pode ser diferente. O original em inglês aparece abaixo de cada título.",
        )}
      </p>
      <p className="fonte-dados">
        {t("Missões e resumos:")} <a href={dados.fonte.url} target="_blank" rel="noopener noreferrer">{dados.fonte.nome}</a> ({dados.fonte.licenca}),
        {t("traduzidos e adaptados.")}
        {(dados.fontes?.length ?? 0) > 1 && (
          <>
            {" "}
            {t("Ordem, escolhas, secundárias e perdíveis conferidos em:")}{" "}
            {dados.fontes!.slice(1).map((f, i) => (
              <span key={f.url}>
                {i > 0 && ", "}
                <a href={f.url} target="_blank" rel="noopener noreferrer">
                  {f.nome}
                </a>
              </span>
            ))}
            . {t("Resumos escritos pela Rota Leonida.")}
          </>
        )}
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

/** "Em que capítulo você está?": marca de uma vez as missões principais anteriores */
function EmQueCapitulo({ capitulos, atual, onEscolher, t }: { capitulos: number[]; atual: number; onEscolher(n: number): void; t: T }) {
  const opcoes = [...capitulos.filter((n) => n > 0), TERMINEI];
  return (
    <div className="em-que-capitulo">
      <span className="rotulo-placa">{t("Em que capítulo você está?")}</span>
      <div className="em-que-capitulo__chips" role="group" aria-label={t("Em que capítulo você está?")}>
        {opcoes.map((n) => (
          <button key={n} className={`chip chip-mini ${atual === n ? "ativo" : ""}`} aria-pressed={atual === n} onClick={() => onEscolher(n)}>
            {n === TERMINEI ? t("Zerei") : ["", "I", "II", "III", "IV", "V"][n] ?? n}
          </button>
        ))}
      </div>
      <p className="dica">{t("Toque no seu capítulo: as missões anteriores ficam marcadas e aparece o que fazer antes de avançar, sem spoiler do que vem depois.")}</p>
    </div>
  );
}
