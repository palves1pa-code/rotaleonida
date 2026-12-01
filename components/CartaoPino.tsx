"use client";

import { Trash2, X } from "lucide-react";
import { lngLatParaJogo } from "@/lib/coords";
import { pinos, type Pino } from "@/lib/pinos";

export function CartaoPino({ pino, onFechar }: { pino: Pino; onFechar(): void }) {
  const { x, y } = lngLatParaJogo(pino.lngLat[0], pino.lngLat[1]);
  return (
    <article className="cartao" aria-label={pino.nome}>
      <button className="icone-btn cartao-fechar" onClick={onFechar} aria-label="Fechar">
        <X size={20} />
      </button>
      <span className="rotulo-placa">{pino.armaId ? "Arma marcada por mim · beta" : "Meu pino"}</span>
      <label className="campo">
        <span className="rotulo-placa">Nome</span>
        <input value={pino.nome} maxLength={60} onChange={(e) => pinos.atualizar(pino.id, { nome: e.target.value })} />
      </label>
      <label className="campo">
        <span className="rotulo-placa">Anotação</span>
        <textarea
          value={pino.nota}
          rows={3}
          maxLength={500}
          placeholder="Ex.: deixei o carro aqui, voltar no capítulo 3…"
          onChange={(e) => pinos.atualizar(pino.id, { nota: e.target.value })}
        />
      </label>
      <p className="dica">
        Coordenadas no jogo: x {Math.round(x)}, y {Math.round(y)}. Salvo só neste aparelho.
      </p>
      <div className="cartao-acoes">
        <button
          className="btn link-perigo"
          onClick={() => {
            if (confirm(`Apagar o pino "${pino.nome}"?`)) {
              pinos.remover(pino.id);
              onFechar();
            }
          }}
        >
          <Trash2 size={18} aria-hidden /> Apagar pino
        </button>
      </div>
    </article>
  );
}
