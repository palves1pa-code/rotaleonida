"use client";
// Campanha "Passe liberado de graça para todo mundo" (PASSE_LIBERADO em lib/passe.ts).
// Tela que substitui a de compra, faixa fixa no rodapé e cartão no painel.
import { useEffect, useState } from "react";
import { Check, Crown, Gift, PartyPopper, Share2, Unlock, X } from "lucide-react";
import { evento } from "@/lib/eventos";
import { MARCA } from "@/lib/marca";
import { conta, passe, useLogado, useTemPasseComprado, PASSE_LIBERADO } from "@/lib/passe";
import { useT } from "@/lib/idioma";
import { precoPasse } from "@/lib/passe-preco";

const LIBERADO_INCLUI = [
  "Teu plano de jogo: o que fazer, o que comprar e o que não perder no teu capítulo",
  "Os carros que valem mais na venda e as lojas que mais rendem no assalto",
  "A melhor arma de cada tipo para o dinheiro que você tem",
  "O aviso antes de perder algo para sempre",
  "Rankings completos, armas lendárias, rotas prontas, pinos ilimitados e mapa sem internet",
];

/** Abre o compartilhamento do celular; no computador, o WhatsApp Web */
export function avisarGalera(t: (s: string) => string, origem: string) {
  evento("liberado_compartilhar", { origem });
  const texto = t("O Passe Leonida do Rota Leonida tá LIBERADO de graça por tempo limitado: plano de jogo, carros que mais valem, melhores armas e o que não dá pra perder no GTA 6.");
  const url = "https://rotaleonida.com/?utm_source=compartilhar&utm_campaign=passe-liberado";
  if (typeof navigator !== "undefined" && navigator.share) {
    navigator.share({ title: "Rota Leonida", text: texto, url }).catch(() => {});
    return;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, "_blank", "noopener");
}

export function TelaLiberado() {
  const t = useT();
  const logado = useLogado();
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && passe.fechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  return (
    <div className="passe-fundo" role="dialog" aria-modal="true" aria-labelledby="liberado-titulo" onClick={passe.fechar}>
      <div className="passe-caixa liberado" onClick={(e) => e.stopPropagation()}>
        <div className="passe-topo">
          <span className="passe-topo__brilho" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARCA.logoEscuro} alt="Rota Leonida" width={190} height={40} />
          <span className="passe-selo liberado__selo">
            <Unlock size={14} aria-hidden /> {t("Passe liberado")}
          </span>
          <button className="icone-btn passe-fechar" onClick={passe.fechar} aria-label={t("Fechar")}>
            <X size={20} />
          </button>
        </div>
        <div className="passe-corpo">
          <p className="liberado__grito">
            <PartyPopper size={18} aria-hidden /> {t("Você não leu errado")}
          </p>
          <h2 id="liberado-titulo" className="liberado__titulo">
            {t("O Passe Leonida tá")} <em>{t("de graça")}</em> {t("pra todo mundo")}
          </h2>
          <p className="passe-sub">
            {t("Sem pagar, sem cartão, sem pegadinha. Por tempo limitado, quem entrar no Rota Leonida leva o Passe completo, seja novo ou antigo por aqui.")}
          </p>
          <ul className="passe-lista">
            {LIBERADO_INCLUI.map((b) => (
              <li key={b}>
                <Check size={16} strokeWidth={3} aria-hidden /> {t(b)}
              </li>
            ))}
          </ul>
          <p className="liberado__prazo">{t("Isso não vai durar. Quando a liberação acabar, o Passe volta a ser pago. Aproveita agora.")}</p>
          <button
            className="btn btn-principal passe-cta"
            onClick={() => {
              evento("liberado_usar");
              passe.fechar();
            }}
          >
            <Crown size={18} aria-hidden /> {t("Bora usar")}
          </button>
          <button className="btn plano-testar" onClick={() => avisarGalera(t, "tela")}>
            <Share2 size={18} aria-hidden /> {t("Avisar a galera")}
          </button>
          {!logado && conta.loginLigado && (
            <button
              className="passe-depois"
              onClick={() => {
                passe.fechar();
                conta.pedir("progresso");
              }}
            >
              {t("Crie a conta grátis para salvar teu progresso na nuvem")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const CHAVE_FAIXA = "rotaleonida:liberado-faixa-fechada";

/** Faixa fixa no rodapé durante a liberação */
export function FaixaLiberado() {
  const t = useT();
  const comprado = useTemPasseComprado();
  const [fechada, setFechada] = useState(true);
  useEffect(() => {
    try {
      setFechada(sessionStorage.getItem(CHAVE_FAIXA) === "1");
    } catch {
      setFechada(false);
    }
  }, []);
  if (!PASSE_LIBERADO || comprado || fechada) return null;
  return (
    <div className="passe-faixa passe-faixa--liberado" role="status">
      <button className="passe-faixa__texto" onClick={() => passe.abrir("liberado")}>
        <Unlock size={14} aria-hidden /> {t("PASSE LIBERADO DE GRAÇA")}
      </button>
      <button onClick={() => avisarGalera(t, "faixa")}>
        <Share2 size={12} aria-hidden /> {t("Avisar a galera")}
      </button>
      <button
        className="passe-faixa__fechar"
        aria-label={t("Fechar")}
        onClick={() => {
          try {
            sessionStorage.setItem(CHAVE_FAIXA, "1");
          } catch {}
          setFechada(true);
        }}
      >
        <X size={12} aria-hidden />
      </button>
    </div>
  );
}

/** Cartão no topo do painel durante a liberação (no lugar do cartão de compra) */
export function CartaoLiberado() {
  const t = useT();
  const comprado = useTemPasseComprado();
  if (!PASSE_LIBERADO || comprado) return null;
  return (
    <div className="cartao-passe cartao-liberado">
      <span className="cartao-passe__topo">
        <span className="cartao-passe__selo">
          <Gift size={14} aria-hidden /> {t("Passe liberado")}
        </span>
        <span className="cartao-passe__preco">
          <s>R$ {precoPasse().toFixed(2).replace(".", ",")}</s> <b>{t("R$ 0")}</b>
        </span>
      </span>
      <b className="cartao-passe__titulo">
        {t("Tudo do Passe")} <em>{t("de graça")}</em>, {t("por tempo limitado")}
      </b>
      <span className="cartao-passe__lista">
        <span>{t("Plano de jogo, rankings, melhores armas e perdíveis: tudo aberto agora.")}</span>
      </span>
      <button type="button" className="cartao-passe__cta" onClick={() => avisarGalera(t, "painel")}>
        <Share2 size={16} aria-hidden /> {t("Avisar a galera")}
      </button>
    </div>
  );
}
