"use client";

import { Trash2, X } from "lucide-react";
import { lngLatParaJogo } from "@/lib/coords";
import { pinos, type Pino } from "@/lib/pinos";
import { useT } from "@/lib/idioma";

export function CartaoPino({ pino, onFechar }: { pino: Pino; onFechar(): void }) {
  const t = useT();
  const { x, y } = lngLatParaJogo(pino.lngLat[0], pino.lngLat[1]);
  return (
    <article className="cartao" aria-label={pino.nome}>
      <button className="icone-btn cartao-fechar" onClick={onFechar} aria-label={t("Fechar")}>
        <X size={20} />
      </button>
      <span className="rotulo-placa">{pino.armaId ? t("Arma marcada por mim · beta") : t("Meu pino")}</span>
      <label className="campo">
        <span className="rotulo-placa">{t("Nome")}</span>
        <input value={pino.nome} maxLength={60} onChange={(e) => pinos.atualizar(pino.id, { nome: e.target.value })} />
      </label>
      <label className="campo">
        <span className="rotulo-placa">{t("Anotação")}</span>
        <textarea
          value={pino.nota}
          rows={3}
          maxLength={500}
          placeholder={t("Ex.: deixei o carro aqui, voltar no capítulo 3…")}
          onChange={(e) => pinos.atualizar(pino.id, { nota: e.target.value })}
        />
      </label>
      <p className="dica">
        {t("Coordenadas no jogo: x {x}, y {y}. Salvo só neste aparelho.", { x: Math.round(x), y: Math.round(y) })}
      </p>
      <div className="cartao-acoes">
        <button
          className="btn link-perigo"
          onClick={() => {
            if (confirm(t("Apagar o pino \"{nome}\"?", { nome: pino.nome }))) {
              pinos.remover(pino.id);
              onFechar();
            }
          }}
        >
          <Trash2 size={18} aria-hidden /> {t("Apagar pino")}
        </button>
      </div>
    </article>
  );
}
