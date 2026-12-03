"use client";
// Tela do Passe Leonida (prévia). O botão de compra ainda não cobra nada.
import { useEffect } from "react";
import { Check, Cloud, Crown, Infinity, Lock, RotateCcw, ShieldCheck, X, Zap } from "lucide-react";
import { MARCA } from "@/lib/marca";
import { formatarNumero } from "@/lib/texto";
import { passe, useBloqueado, useMotivoPasse, PINOS_GRATIS, type MotivoPasse } from "@/lib/passe";
import { useT } from "@/lib/idioma";

const TITULO: Record<MotivoPasse, string> = {
  rota: "Rotas são do Passe Leonida",
  pinos: "Você já usou os {n} pinos grátis",
  offline: "Mapa sem internet é do Passe Leonida",
  atalho: "Isso faz parte do Passe Leonida",
  progresso: "Salvar progresso é do Passe Leonida",
  favoritos: "Favoritos são do Passe Leonida",
  ranking: "O ranking dos carros é do Passe Leonida",
  lendarias: "As armas lendárias são do Passe Leonida",
};

const BENEFICIOS = [
  "Seu progresso salvo: locais achados, missões, conquistas, roupas e favoritos, em qualquer aparelho",
  "Rota traçada no mapa para dinheiro, carros raros, cada categoria e o seu outfit",
  "Ranking dos carros raros e onde estão as armas lendárias",
  "Pinos ilimitados e mapa offline para usar como segunda tela",
  "Tudo o que entrar no Passe daqui pra frente, sem pagar de novo",
];

interface Props {
  locais: number;
  carros: number;
  lendarias: number;
}

export function Paywall({ locais, carros, lendarias }: Props) {
  const t = useT();
  const motivo = useMotivoPasse();
  useEffect(() => {
    if (!motivo) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && passe.fechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [motivo]);
  if (!motivo) return null;
  const preview = () => alert(t("Prévia: o pagamento ainda não está ativo."));

  return (
    <div className="passe-fundo" role="dialog" aria-modal="true" aria-labelledby="passe-titulo" onClick={passe.fechar}>
      <div className="passe-caixa" onClick={(e) => e.stopPropagation()}>
        <div className="passe-topo">
          <span className="passe-topo__brilho" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARCA.logoEscuro} alt="Rota Leonida" width={190} height={40} />
          <span className="passe-selo">
            <Crown size={14} aria-hidden /> Passe Leonida
          </span>
          <button className="icone-btn passe-fechar" onClick={passe.fechar} aria-label={t("Fechar")}>
            <X size={20} />
          </button>
        </div>
        <div className="passe-corpo">
          <p className="passe-motivo">
            <Lock size={14} aria-hidden /> {t(TITULO[motivo], { n: PINOS_GRATIS })}
          </p>
          <h2 id="passe-titulo">
            {t("Zere Leonida")} <em>{t("sem rodar à toa")}</em>
          </h2>
          <p className="passe-sub">
            {t(
              "O mapa com todos os locais continua grátis. O Passe traça o caminho por você: menos tempo procurando, mais tempo jogando.",
            )}
          </p>
          <div className="passe-numeros">
            <div>
              <b>{formatarNumero(locais)}</b>
              <small>{t("locais no mapa")}</small>
            </div>
            <div>
              <b>{formatarNumero(carros)}</b>
              <small>{t("carros raros")}</small>
            </div>
            <div>
              <b>{formatarNumero(lendarias)}</b>
              <small>{t("armas lendárias")}</small>
            </div>
            <div>
              <Cloud size={22} aria-hidden />
              <small>{t("progresso na nuvem")}</small>
            </div>
          </div>
          <ul className="passe-lista">
            {BENEFICIOS.map((b) => (
              <li key={b}>
                <Check size={16} strokeWidth={3} aria-hidden /> {t(b)}
              </li>
            ))}
          </ul>
          <div className="passe-preco">
            <div>
              <small>{t("Pagamento único")}</small>
              <p>
                <s>R$ 19,90</s> <b>R$ 14,90</b>
              </p>
              <small>{t("preço de lançamento")}</small>
            </div>
            <span className="passe-sempre">
              <Infinity size={16} aria-hidden /> {t("Seu para sempre")}
            </span>
          </div>
          <button className="btn btn-principal passe-cta" onClick={preview}>
            <Crown size={18} aria-hidden /> {t("Liberar meu Passe")}
          </button>
          <ul className="passe-confianca">
            <li>
              <ShieldCheck size={14} aria-hidden /> {t("Pix ou cartão")}
            </li>
            <li>
              <Zap size={14} aria-hidden /> {t("Liberação na hora")}
            </li>
            <li>
              <RotateCcw size={14} aria-hidden /> {t("7 dias para desistir")}
            </li>
          </ul>
          <button className="passe-depois" onClick={preview}>
            {t("Já comprei? Entrar com o Google")}
          </button>
          <button className="passe-depois passe-depois--fraco" onClick={passe.fechar}>
            {t("Continuar no grátis")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Faixa no topo avisando que a prévia está ligada */
export function FaixaPrevia() {
  const t = useT();
  const bloqueado = useBloqueado();
  if (!bloqueado) return null;
  return (
    <div className="passe-faixa" role="status">
      <Lock size={14} aria-hidden /> {t("Prévia do bloqueio")}
      <button onClick={passe.sairDaPrevia}>{t("Sair da prévia")}</button>
    </div>
  );
}

/** Selo "Passe" para pôr ao lado de recursos pagos */
export function SeloPasse() {
  const t = useT();
  const bloqueado = useBloqueado();
  if (!bloqueado) return null;
  return (
    <span className="passe-mini" aria-label={t("Recurso do Passe Leonida")}>
      <Lock size={11} strokeWidth={3} aria-hidden /> Passe
    </span>
  );
}
