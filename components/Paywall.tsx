"use client";
// Tela do Passe Leonida. "Liberar meu Passe" exige login e leva ao checkout do Mercado Pago.
import { useEffect, useState } from "react";
import { Car, Check, ChevronRight, Cloud, Crown, Infinity, Lock, RotateCcw, Route, ShieldCheck, WifiOff, X, Zap } from "lucide-react";
import { evento } from "@/lib/eventos";
import { MARCA } from "@/lib/marca";
import { formatarNumero } from "@/lib/texto";
import { passe, useBloqueado, useMotivoPasse, usePrevia, useTemPasse, PINOS_GRATIS, type MotivoPasse } from "@/lib/passe";
import { comprarPasse, jaComprei, useConta } from "@/lib/nuvem";
import { PRECO_CHEIO, PRECO_USD_CHEIO, FIM_LANCAMENTO, lancamentoAtivo, precoPasse, precoUsd } from "@/lib/passe-preco";
import { useRegiaoPasse } from "@/lib/passe-regiao";
import { useT } from "@/lib/idioma";
import { BotaoSuporte } from "./passe/BotaoSuporte";

const TITULO: Record<MotivoPasse, string> = {
  rota: "Rotas são do Passe Leonida",
  pinos: "Você já usou os {n} pinos grátis",
  offline: "Mapa sem internet é do Passe Leonida",
  atalho: "Isso faz parte do Passe Leonida",
  progresso: "Salvar o progresso na nuvem é do Passe Leonida",
  favoritos: "Favoritos são do Passe Leonida",
  ranking: "O ranking dos carros é do Passe Leonida",
  lendarias: "As armas lendárias são do Passe Leonida",
  completo: "Libere a versão completa do Rota Leonida",
};

const BENEFICIOS = [
  "Rotas por coleção: relógios, cartas, visuais únicos e cada categoria do mapa",
  "Rotas completas, sem limite de paradas: dinheiro, carros raros, cada categoria e o seu outfit",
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
  const conta = useConta();
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const regiao = useRegiaoPasse();
  useEffect(() => setAviso(null), [motivo]);
  if (!motivo) return null;
  const comprar = async () => {
    setOcupado(true);
    setAviso(null);
    const r = await comprarPasse(regiao.regiao);
    if (r === "erro") setAviso(t("Não deu para abrir o pagamento agora. Tente de novo em instantes."));
    if (r === "indisponivel") setAviso(t("O pagamento ainda não está disponível. Volte em breve."));
    if (r !== "redirecionando" && r !== "login") setOcupado(false);
  };
  const entrar = async () => {
    setOcupado(true);
    const tem = await jaComprei();
    if (!tem && conta.usuario) setAviso(t("Não encontramos um Passe nesta conta. Se pagou agora, aguarde um minuto e tente de novo."));
    setOcupado(false);
  };
  const real = (v: number) => `R$ ${v.toFixed(2).replace(".", ",")}`;
  const dolar = (v: number) => `US$ ${v.toFixed(2)}`;
  const int = regiao.regiao === "int";
  const outra = int ? "br" : "int";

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
              <Route size={22} aria-hidden />
              <small>{t("rotas prontas")}</small>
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
                {int ? (
                  <>
                    {lancamentoAtivo() && <s>{dolar(PRECO_USD_CHEIO)}</s>} <b>{dolar(precoUsd())}</b>
                  </>
                ) : (
                  <>
                    {lancamentoAtivo() && <s>{real(PRECO_CHEIO)}</s>} <b>{real(precoPasse())}</b>
                  </>
                )}
              </p>
              <small>{lancamentoAtivo() ? <ContagemLancamento /> : t("preço normal")}</small>
            </div>
            <span className="passe-sempre">
              <Infinity size={16} aria-hidden /> {t("Seu para sempre")}
            </span>
          </div>
          <button className="btn btn-principal passe-cta" onClick={comprar} disabled={ocupado}>
            <Crown size={18} aria-hidden /> {ocupado ? t("Abrindo o pagamento…") : t("Liberar meu Passe")}
          </button>
          {regiao.disponiveis.includes(outra) && (
            <button type="button" className="passe-moeda" onClick={() => regiao.escolher(outra)}>
              {int ? t("No Brasil? Pagar em reais, com Pix") : t("Fora do Brasil? Pagar em dólar, com cartão internacional")}
            </button>
          )}
          {!conta.usuario && <p className="passe-nota">{t("Você entra com o Google antes de pagar: o Passe fica na sua conta e vale em qualquer aparelho.")}</p>}
          {aviso && (
            <p className="passe-nota passe-nota--aviso" role="alert">
              {aviso}
            </p>
          )}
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
          <button className="passe-depois" onClick={entrar} disabled={ocupado}>
            {conta.usuario ? t("Já comprei? Conferir meu Passe") : t("Já comprei? Entrar com o Google")}
          </button>
          {!int && (
            <a className="passe-indicar" href="/indicar" onClick={() => passe.fechar()}>
              {t("Prefere não pagar? Indique 5 amigos e ganhe o Passe grátis")}
            </a>
          )}
          <BotaoSuporte />
          <p className="passe-nota">
            {t("Ao comprar, você concorda com os")}{" "}
            <a href="/termos" target="_blank">
              {t("Termos de uso")}
            </a>
            .
          </p>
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
  const previa = usePrevia();
  const tem = useTemPasse();
  if (!previa || tem) return null;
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

/** Cartão do Passe no topo do painel: mostra o que o Passe faz e o preço, abre a tela de compra */
export function CartaoPasse() {
  const t = useT();
  const regiao = useRegiaoPasse();
  const preco = regiao.regiao === "int" ? `US$ ${precoUsd().toFixed(2)}` : `R$ ${precoPasse().toFixed(2).replace(".", ",")}`;
  const itens = [
    [Route, "Rotas prontas no mapa"],
    [Cloud, "Progresso grátis na conta"],
    [Car, "Ranking dos carros raros"],
    [WifiOff, "Mapa sem internet"],
  ] as const;
  return (
    <button
      type="button"
      className="cartao-passe"
      onClick={() => {
        evento("passe_cartao_painel");
        passe.abrir("completo");
      }}
    >
      <span className="cartao-passe__topo">
        <span className="cartao-passe__selo">
          <Crown size={14} aria-hidden /> Passe Leonida
        </span>
        <span className="cartao-passe__preco">
          {preco} <small>{t("uma vez")}</small>
        </span>
      </span>
      <b className="cartao-passe__titulo">
        {t("Zere Leonida")} <em>{t("sem rodar à toa")}</em>
      </b>
      <span className="cartao-passe__lista">
        {itens.map(([Icone, txt]) => (
          <span key={txt}>
            <Icone size={15} aria-hidden /> {t(txt)}
          </span>
        ))}
      </span>
      <span className="cartao-passe__cta">
        {t("Ver o que vem no Passe")} <ChevronRight size={16} aria-hidden />
      </span>
    </button>
  );
}

/** "preço de lançamento até 31/12 · faltam 3 dias" (prazo real, em lib/passe-preco.ts) */
export function ContagemLancamento() {
  const t = useT();
  const [agora, setAgora] = useState<number | null>(null);
  useEffect(() => {
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  const resta = agora === null ? null : FIM_LANCAMENTO - agora;
  if (resta === null || resta <= 0) return <>{t("preço de lançamento até 31/12")}</>;
  const dias = Math.floor(resta / 86_400_000);
  const horas = Math.floor((resta % 86_400_000) / 3_600_000);
  return (
    <>
      {t("preço de lançamento até 31/12")} ·{" "}
      <b className="contagem">{dias > 0 ? t("faltam {d} dias e {h}h", { d: dias, h: horas }) : t("acaba hoje, faltam {h}h", { h: horas })}</b>
    </>
  );
}
