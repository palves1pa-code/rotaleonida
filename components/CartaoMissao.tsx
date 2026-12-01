"use client";

import { Check, ExternalLink, MapPin, X } from "lucide-react";
import type { Missao } from "@/lib/missoes-cliente";

interface Props {
  missao: Missao;
  concluida: boolean;
  onFechar(): void;
  onAlternar(): void;
  onVerLocal(i: number): void;
}

const CAP = ["Prólogo", "Capítulo I", "Capítulo II", "Capítulo III", "Capítulo IV", "Capítulo V"];

export function CartaoMissao({ missao: m, concluida, onFechar, onAlternar, onVerLocal }: Props) {
  return (
    <article className="cartao" aria-label={m.titulo}>
      <button className="icone-btn cartao-fechar" onClick={onFechar} aria-label="Fechar">
        <X size={20} />
      </button>
      <span className="rotulo-placa">
        {m.capitulo === null ? "Missão secundária" : `Missão · ${CAP[m.capitulo]}`}
        {m.edicao ? ` · ${m.edicao}` : ""}
      </span>
      <h2>{m.titulo}</h2>
      {m.original !== m.titulo && <p className="titulo-original">Título original: {m.original}</p>}
      {(m.protagonistas || m.contato) && (
        <p className="cartao-local rotulo-placa">
          {[m.protagonistas?.join(" e "), m.contato && `Contato: ${m.contato}`].filter(Boolean).join(" · ")}
        </p>
      )}
      {m.resumo ? <p>{m.resumo}</p> : <p className="dica">Detalhes desta missão ainda não confirmados pelas nossas fontes.</p>}
      {m.escolha && (
        <p className="selos">
          <span className="selo-escolha">Escolha: {m.escolha}</span>
        </p>
      )}
      {m.locais.length > 0 && (
        <div className="cartao-real">
          <span className="rotulo-placa">Onde acontece</span>
          {m.locais.map((l, i) => (
            <button key={i} className="local-missao" onClick={() => onVerLocal(i)}>
              <MapPin size={14} aria-hidden /> {l.nome}
              {l.aproximado && <small> (área aproximada)</small>}
            </button>
          ))}
        </div>
      )}
      <div className="cartao-acoes">
        <button className={`btn btn-principal btn-achado ${concluida ? "feito" : ""}`} onClick={onAlternar} aria-pressed={concluida}>
          <Check size={18} aria-hidden />
          {concluida ? "Concluída!" : "Marcar como concluída"}
        </button>
      </div>
      <p className="cartao-rodape">
        Fonte:{" "}
        <a href={m.fonte.url} target="_blank" rel="noopener noreferrer">
          GTA Wiki <ExternalLink size={11} aria-hidden />
        </a>{" "}
        (CC BY-SA), traduzido e adaptado.
      </p>
    </article>
  );
}
