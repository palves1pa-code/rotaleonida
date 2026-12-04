"use client";
import { MapPinned, Route, Trash2, X } from "lucide-react";
import { useT } from "@/lib/idioma";
import { minhaRota, useMinhaRota } from "@/lib/progresso";
import { localPonto, tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { IconeCategoria } from "@/components/IconeCategoria";

type Props = {
  porId: Map<string, PontoCliente>;
  onRota(titulo: string, lista: PontoCliente[], incluirAchados?: boolean): void;
  onSelecionar(id: string): void;
};

/** "Minha rota": o jogador escolhe os locais (botão no cartão) e o mapa liga tudo numa ordem sugerida */
export function AtalhoMinhaRota({ porId, onRota, onSelecionar }: Props) {
  const t = useT();
  const ids = useMinhaRota();
  const lista = [...ids].map((id) => porId.get(id)).filter((p): p is PontoCliente => !!p);
  return (
    <details className="atalho atalho-minha-rota">
      <summary className="rl-feature">
        <span className="rl-feature__icon">
          <MapPinned size={22} strokeWidth={2.4} aria-hidden />
        </span>
        <span className="rl-feature__txt">
          <span className="rl-feature__title">{t("Minha rota")}</span>
          <span className="rl-feature__sub">
            {lista.length
              ? t(lista.length === 1 ? "{n} local escolhido" : "{n} locais escolhidos", { n: lista.length })
              : t("Monte sua própria rota com os locais que quiser")}
          </span>
        </span>
        <span className="rl-feature__palm menu-palm" aria-hidden />
      </summary>
      {lista.length === 0 ? (
        <p className="dica">
          {t("Abra qualquer local no mapa e toque no botão de rota do cartão para adicioná-lo aqui. Depois é só traçar: o mapa liga tudo numa ordem sugerida.")}
        </p>
      ) : (
        <>
          <div className="atalho-colecao__acoes">
            <button className="rl-chip" disabled={lista.length < 2} onClick={() => onRota(t("Minha rota"), lista, true)}>
              <Route size={16} aria-hidden /> {t("Traçar minha rota ({n})", { n: lista.length })}
            </button>
            <button className="rl-chip" onClick={() => confirm(t("Tirar todos os locais da sua rota?")) && minhaRota.limpar()}>
              <Trash2 size={16} aria-hidden /> {t("Limpar")}
            </button>
          </div>
          {lista.length < 2 && <p className="dica">{t("Adicione pelo menos 2 locais para traçar a rota.")}</p>}
          <ul className="atalho-colecao__lista">
            {lista.map((p) => (
              <li key={p.id} className="minha-rota__item">
                <button className="minha-rota__abrir" onClick={() => onSelecionar(p.id)}>
                  <IconeCategoria id={p.categoria} tamanho={16} />
                  <span>
                    {tituloPonto(p)}
                    <small>{localPonto(p)}</small>
                  </span>
                </button>
                <button className="icone-btn" aria-label={t("Tirar da minha rota")} onClick={() => minhaRota.definir(p.id, false)}>
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
