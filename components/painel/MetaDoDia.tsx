"use client";
// "Meta de hoje": a lista do que o jogador quer fazer nesta jogatina, com checklist.
// Itens de texto livre ou locais do mapa (adicionados pela ficha do local ou pelo plano de jogo).
import { useState } from "react";
import { Check, Flame, MapPin, Plus, Target, Trash2 } from "lucide-react";
import { useSequencia } from "@/lib/sequencia";
import { estaFeito, hoje, meta, META_MAX_TEXTO, useMeta } from "@/lib/meta";
import { useIdioma, useT } from "@/lib/idioma";

interface Props {
  achados: ReadonlySet<string>;
  onSelecionar(id: string): void;
}

export function MetaDoDia({ achados, onSelecionar }: Props) {
  const t = useT();
  const idioma = useIdioma();
  const m = useMeta();
  const seq = useSequencia();
  const [texto, setTexto] = useState("");
  const feitos = m.itens.filter((i) => estaFeito(i, achados)).length;
  const total = m.itens.length;
  const deOutroDia = total > 0 && m.dia && m.dia !== hoje();
  const dataCurta = m.dia ? new Date(`${m.dia}T12:00:00`).toLocaleDateString(idioma === "pt" ? "pt-BR" : idioma, { day: "2-digit", month: "2-digit" }) : "";

  const adicionar = (e: React.FormEvent) => {
    e.preventDefault();
    if (meta.adicionar(texto)) setTexto("");
  };

  return (
    <details className="rotas-prontas atalho meta-dia" open={total > 0 || undefined}>
      <summary className="rl-feature">
        <span className="rl-feature__icon">
          <Target size={22} strokeWidth={2.4} aria-hidden />
        </span>
        <span className="rl-feature__txt">
          <span className="rl-feature__title">{t("Meta de hoje")}</span>
          <span className="rl-feature__sub">
            {total ? t("{f} de {n} feitos", { f: feitos, n: total }) : t("Monte a lista do que quer fazer nesta jogatina")}
          </span>
        </span>
        {seq.dias > 0 && (
          <span className={`meta-dia__fogo${seq.hojeAtivo ? "" : " apagando"}`} title={t("Dias seguidos jogando")}>
            <Flame size={15} aria-hidden /> {seq.dias}
          </span>
        )}
        <span className="rl-feature__palm menu-palm" aria-hidden />
      </summary>

      <div className="meta-dia__seq">
        <ol aria-label={t("Últimos 7 dias")}>
          {seq.semana.map((d) => (
            <li key={d.dia} className={d.ativo ? "ativo" : undefined} title={d.dia}>
              <span>{new Date(`${d.dia}T12:00:00`).toLocaleDateString(idioma === "pt" ? "pt-BR" : idioma, { weekday: "narrow" })}</span>
            </li>
          ))}
        </ol>
        <p>
          {seq.dias === 0
            ? t("Marque um achado ou cumpra um item da meta hoje para começar sua sequência.")
            : seq.hojeAtivo
              ? t("{n} dias seguidos. Volte amanhã para manter.", { n: seq.dias })
              : t("Sua sequência de {n} dias acaba hoje: marque um achado ou cumpra um item da meta.", { n: seq.dias })}
          {seq.recorde > 1 && <> {t("Recorde: {n}.", { n: seq.recorde })}</>}
        </p>
      </div>

      {total > 0 && (
        <div className="rl-progress meta-dia__barra" aria-hidden>
          <div className="rl-progress__bar" style={{ width: `${Math.round((feitos / total) * 100)}%` }} />
        </div>
      )}

      {deOutroDia && (
        <div className="meta-dia__ontem">
          <p>{t("Esta lista é de {d}.", { d: dataCurta })}</p>
          <div className="filtros">
            <button className="chip chip-mini" onClick={() => meta.continuarHoje(achados)}>
              {t("Levar os pendentes para hoje")}
            </button>
            <button className="chip chip-mini" onClick={() => meta.limpar()}>
              {t("Começar do zero")}
            </button>
          </div>
        </div>
      )}

      <form className="meta-dia__form" onSubmit={adicionar}>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={META_MAX_TEXTO}
          placeholder={t("Ex.: roubar o carro raro, comprar a escopeta…")}
          aria-label={t("Novo item da meta")}
        />
        <button className="icone-btn" type="submit" aria-label={t("Adicionar")} disabled={!texto.trim()}>
          <Plus size={18} />
        </button>
      </form>
      {!total && (
        <p className="dica">
          {t("Também dá para adicionar locais: abra um ponto no mapa ou um item do teu plano de jogo e toque em")} <Target size={13} aria-label={t("Meta de hoje")} />.
        </p>
      )}

      <ul className="meta-dia__lista">
        {m.itens.map((i) => {
          const feito = estaFeito(i, achados);
          return (
            <li key={i.id} className={feito ? "feito" : undefined}>
              <button className="meta-dia__check" role="checkbox" aria-checked={feito} onClick={() => meta.alternar(i.id)} aria-label={i.texto}>
                {feito && <Check size={14} strokeWidth={3} />}
              </button>
              {i.ponto ? (
                <button className="meta-dia__texto" onClick={() => onSelecionar(i.ponto!)}>
                  {i.texto} <MapPin size={12} aria-label={t("Ver no mapa")} />
                </button>
              ) : (
                <span className="meta-dia__texto">{i.texto}</span>
              )}
              <button className="icone-btn meta-dia__tirar" onClick={() => meta.remover(i.id)} aria-label={t("Tirar da meta")}>
                <Trash2 size={14} />
              </button>
            </li>
          );
        })}
      </ul>
      {total > 0 && feitos === total && <p className="meta-dia__fim">{t("Meta cumprida! 🎉")}</p>}
    </details>
  );
}

/** Botão para pôr um local na meta de hoje (ficha do local e plano de jogo) */
export function BotaoMeta({ ponto, texto, mini }: { ponto: string; texto: string; mini?: boolean }) {
  const t = useT();
  const m = useMeta();
  const na = m.itens.some((i) => i.ponto === ponto);
  return (
    <button
      className={`icone-btn btn-meta ${na ? "ligado" : ""}${mini ? " btn-meta--mini" : ""}`}
      aria-pressed={na}
      aria-label={na ? t("Tirar da meta de hoje") : t("Pôr na meta de hoje")}
      title={na ? t("Tirar da meta de hoje") : t("Pôr na meta de hoje")}
      onClick={(e) => {
        e.stopPropagation();
        const item = m.itens.find((i) => i.ponto === ponto);
        if (item) meta.remover(item.id);
        else meta.adicionar(texto, ponto);
      }}
    >
      <Target size={mini ? 15 : 18} />
    </button>
  );
}
