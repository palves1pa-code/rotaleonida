"use client";
// Acessórios de uma arma como aparecem na loja do jogo (gravações da Rota Leonida).
// Toque numa peça para somar o preço e ver o efeito nos atributos (quando o jogo mostrou o efeito).
import { Check, ChevronDown, Palette, RotateCcw } from "lucide-react";
import type { AcessoriosJogo, Atributo, OpcaoJogo } from "@/lib/montador";
import { formatarNumero } from "@/lib/texto";

const $ = (n: number) => `$${formatarNumero(n)}`;
const efeito = (n: number) => `${n > 0 ? "+" : ""}${n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;

/** índice escolhido em cada componente; sem escolha, vale a peça de fábrica (aplicada) */
export type Escolhas = Record<string, number>;

export const opcaoEscolhida = (acc: AcessoriosJogo, escolhas: Escolhas, compId: string): OpcaoJogo | undefined => {
  const c = acc.componentes.find((x) => x.id === compId);
  if (!c) return undefined;
  const i = escolhas[compId] ?? c.opcoes.findIndex((o) => o.aplicado);
  return i >= 0 ? c.opcoes[i] : undefined;
};

/** soma dos preços, peças sem preço anotado e efeitos (0 a 10) das peças trocadas */
export function resumoEscolhas(acc: AcessoriosJogo, escolhas: Escolhas) {
  let total = 0;
  let semPreco = 0;
  const efeitos: Record<string, number> = {};
  for (const c of acc.componentes) {
    const o = escolhas[c.id] != null ? c.opcoes[escolhas[c.id]] : undefined;
    if (!o || o.aplicado) continue;
    if (o.preco != null) total += o.preco;
    else semPreco++;
    for (const [k, v] of Object.entries(o.efeitos ?? {})) efeitos[k] = Math.round(((efeitos[k] ?? 0) + v) * 10) / 10;
  }
  return { total, semPreco, efeitos, trocadas: Object.keys(escolhas).length };
}

interface Props {
  acc: AcessoriosJogo;
  atributos: Atributo[];
  escolhas: Escolhas;
  onEscolher: (compId: string, indice: number | null) => void;
  onLimpar: () => void;
}

export function PecasJogo({ acc, atributos, escolhas, onEscolher, onLimpar }: Props) {
  const r = resumoEscolhas(acc, escolhas);
  const nomeAtr = (id: string) => atributos.find((a) => a.id === id)?.nome ?? id;
  const est = acc.estetica;
  return (
    <section className="montador-slots" aria-label="Acessórios">
      <h3 className="montador-sub">
        Acessórios <span className="selo-exemplo selo-fonte">conferidos no jogo</span>
      </h3>
      <p className="dica">
        {acc.componentes.length} encaixes, como aparecem na loja. Toque numa peça para somar o preço
        {acc.componentes.some((c) => c.opcoes.some((o) => o.efeitos)) ? " e ver o efeito nos atributos ao lado" : ""}.
      </p>
      <div className="pecas-total" role="status">
        <span>
          <small>Peças escolhidas</small>
          <b>{$(r.total)}</b>
          {r.semPreco > 0 && <small> + {r.semPreco} com preço a conferir</small>}
        </span>
        {r.trocadas > 0 && (
          <button className="btn btn-mini" onClick={onLimpar}>
            <RotateCcw size={14} aria-hidden /> De fábrica
          </button>
        )}
      </div>
      <div className="pecas-lista">
        {acc.componentes.map((c) => {
          const atual = escolhas[c.id] ?? c.opcoes.findIndex((o) => o.aplicado);
          const faltam = c.total && c.total > c.opcoes.length ? c.total - c.opcoes.length : 0;
          return (
            <div key={c.id} className={`montador-slot${escolhas[c.id] != null ? " escolhido" : ""}`}>
              <div className="montador-slot__topo">
                <b>{c.nome}</b>
                {c.total ? <small>{c.total} opções no jogo</small> : null}
              </div>
              {c.desc && <p className="pecas-desc">{c.desc}</p>}
              <ul className="montador-opcoes">
                {c.opcoes.map((o, i) => (
                  <li key={o.nome}>
                    <button
                      aria-pressed={atual === i}
                      onClick={() => onEscolher(c.id, atual === i && !o.aplicado ? null : o.aplicado ? null : i)}
                    >
                      <span>
                        {o.nome}
                        {(o.nota || o.efeitos) && (
                          <small>
                            {[o.nota, ...Object.entries(o.efeitos ?? {}).map(([k, v]) => `${nomeAtr(k)} ${efeito(v)}`)].filter(Boolean).join(" · ")}
                          </small>
                        )}
                      </span>
                      <b>
                        {o.aplicado ? (
                          <>
                            <Check size={14} aria-hidden /> De fábrica
                          </>
                        ) : o.preco != null ? (
                          $(o.preco)
                        ) : (
                          <small>a conferir</small>
                        )}
                      </b>
                    </button>
                  </li>
                ))}
              </ul>
              {faltam > 0 && <small className="pecas-faltam">+ {faltam} que ainda não gravamos</small>}
            </div>
          );
        })}
      </div>
      {est && (
        <details className="montador-ficha-mais pecas-estetica">
          <summary>
            <Palette size={14} aria-hidden /> Estética: paleta, cor{est.envelopamento ? " e envelopamento" : ""} <ChevronDown size={14} aria-hidden />
          </summary>
          {est.paleta && (
            <>
              <h4>Paleta</h4>
              <p className="pecas-desc">Aplica combinações populares de cores.</p>
              <ul className="pecas-precos">
                {est.paleta.map((p) => (
                  <li key={p.nome}>
                    <span>{p.nome}</span> <b>{$(p.preco)}</b>
                  </li>
                ))}
              </ul>
            </>
          )}
          {est.cores && (
            <>
              <h4>Cor, parte por parte</h4>
              <ul className="pecas-precos">
                {est.cores.map((c) => (
                  <li key={c.parte} className="pecas-cor">
                    <span>
                      <b>{c.parte}</b>
                      {c.desc && <small>{c.desc}</small>}
                      {c.acabamentos && <small>{c.acabamentos.join(" · ")}</small>}
                      {c.exemplos && <small>{c.exemplos.map((x) => `${x.nome}: ${$(x.preco)}`).join(" · ")}</small>}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {est.envelopamento && (
            <>
              <h4>Envelopamento</h4>
              <p className="pecas-desc">Aplica uma película estética estampada.</p>
              <ul className="pecas-precos">
                {est.envelopamento.map((p) => (
                  <li key={p.nome}>
                    <span>{p.nome}</span> <b>{$(p.preco)}</b>
                  </li>
                ))}
              </ul>
            </>
          )}
        </details>
      )}
    </section>
  );
}
