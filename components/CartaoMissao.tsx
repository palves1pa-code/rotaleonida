"use client";

import { Check, ExternalLink, MapPin, X } from "lucide-react";
import { nomeFonte, type Missao } from "@/lib/missoes-cliente";
import { useIdioma, useT } from "@/lib/idioma";

interface Props {
  missao: Missao;
  concluida: boolean;
  onFechar(): void;
  onAlternar(): void;
  onVerLocal(i: number): void;
}

const CAP = ["Prólogo", "Capítulo I", "Capítulo II", "Capítulo III", "Capítulo IV", "Capítulo V"];

export function CartaoMissao({ missao: m, concluida, onFechar, onAlternar, onVerLocal }: Props) {
  const t = useT();
  const idioma = useIdioma();
  const tituloM = idioma === "pt" ? m.titulo : m.original;
  const secundaria = m.capitulo === null || m.tipo === "opcional" || m.tipo === "estranhos";
  const wiki = m.fonte.url.includes("gta.fandom.com");
  return (
    <article className="cartao" aria-label={tituloM}>
      <button className="icone-btn cartao-fechar" onClick={onFechar} aria-label={t("Fechar")}>
        <X size={20} />
      </button>
      <span className="rotulo-placa">
        {secundaria ? t("Missão secundária") : t("Missão · {capitulo}", { capitulo: t(CAP[m.capitulo!]) })}
        {secundaria && m.capitulo !== null ? ` · ${t(CAP[m.capitulo])}` : ""}
        {m.tipo === "tarefa" ? ` · ${t("Tarefa")}` : ""}
        {m.edicao ? ` · ${m.edicao}` : ""}
      </span>
      <h2>{tituloM}</h2>
      {m.original !== tituloM && <p className="titulo-original">{t("Título original:")} {m.original}</p>}
      {(m.protagonistas || m.contato) && (
        <p className="cartao-local rotulo-placa">
          {[m.protagonistas?.join(` ${t("e")} `), m.contato && t("Contato: {nome}", { nome: m.contato })].filter(Boolean).join(" · ")}
        </p>
      )}
      {m.resumoJogo && idioma === "pt" && (
        <div className="resumo-jogo">
          <span className="rotulo-placa">{t("Resumo do jogo")}</span>
          <p>{m.resumoJogo}</p>
        </div>
      )}
      {m.resumo ? (
        m.resumoJogo && idioma === "pt" ? (
          <details className="resumo-mais">
            <summary>{t("Mais detalhes")}</summary>
            <p>{m.resumo}</p>
          </details>
        ) : (
          <p>{m.resumo}</p>
        )
      ) : (
        !m.resumoJogo && <p className="dica">{t("Detalhes desta missão ainda não confirmados pelas nossas fontes.")}</p>
      )}
      {m.escolha && (
        <p className="selos">
          <span className="selo-escolha">{t("Escolha:")} {m.escolha}</span>
        </p>
      )}
      {m.perdivel && (
        <p className="aviso-dados">{t("Perdível: some de vez se não for feita a tempo.")}</p>
      )}
      {m.locais.length > 0 && (
        <div className="cartao-real">
          <span className="rotulo-placa">{t("Onde acontece")}</span>
          {m.locais.map((l, i) => (
            <button key={i} className="local-missao" onClick={() => onVerLocal(i)}>
              <MapPin size={14} aria-hidden /> {l.nome}
              {l.aproximado && <small> ({t("área aproximada")})</small>}
            </button>
          ))}
        </div>
      )}
      <div className="cartao-acoes">
        <button className={`btn btn-principal btn-achado ${concluida ? "feito" : ""}`} onClick={onAlternar} aria-pressed={concluida}>
          <Check size={18} aria-hidden />
          {concluida ? t("Concluída!") : t("Marcar como concluída")}
        </button>
      </div>
      <p className="cartao-rodape">
        {t("Fonte:")}{" "}
        <a href={m.fonte.url} target="_blank" rel="noopener noreferrer">
          {nomeFonte(m.fonte.url)} <ExternalLink size={11} aria-hidden />
        </a>{" "}
        {wiki ? t("(CC BY-SA), traduzido e adaptado.") : t("(resumo escrito pela Rota Leonida).")}
        {m.fonte.extras?.map((u) => (
          <span key={u}>
            {" · "}
            <a href={u} target="_blank" rel="noopener noreferrer">
              {nomeFonte(u)}
            </a>
          </span>
        ))}
      </p>
    </article>
  );
}
