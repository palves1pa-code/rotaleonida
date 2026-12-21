"use client";
// Campanha "Passe liberado de graça para todo mundo" até FIM_LIBERADO (lib/passe.ts): 15/12/2026 23:59.
// Tela que substitui a de compra, faixa fixa no rodapé e cartão no painel, com contagem regressiva
// e a opção de garantir o Passe (R$ 7,90 / US$ 2,90, pagamento único) antes de acabar.
import { useEffect, useState } from "react";
import { Check, Crown, Share2, Timer, Unlock, X } from "lucide-react";
import { evento } from "@/lib/eventos";
import { MARCA } from "@/lib/marca";
import { conta, passe, useLogado, useTemPasseComprado, liberadoAgora, FIM_LIBERADO } from "@/lib/passe";
import { comprarPasse, useConta } from "@/lib/nuvem";
import { useRegiaoPasse } from "@/lib/passe-regiao";
import { useT } from "@/lib/idioma";
import { precoPasse, precoUsd } from "@/lib/passe-preco";

const LIBERADO_INCLUI = [
  "Teu plano de jogo: o que fazer, o que comprar e o que não perder no teu capítulo",
  "Os carros que valem mais na venda e as lojas que mais rendem no assalto",
  "A melhor arma de cada tipo para o dinheiro que você tem",
  "O aviso antes de perder algo para sempre",
  "Rankings completos, armas lendárias, rotas prontas, pinos ilimitados e mapa sem internet",
];

/** Milissegundos até o fim da liberação (null antes de montar no navegador) */
function useResta() {
  const [agora, setAgora] = useState<number | null>(null);
  useEffect(() => {
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return agora === null ? null : FIM_LIBERADO - agora;
}
const dois = (n: number) => String(n).padStart(2, "0");
/** "05:12:09" */
function relogio(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${dois(Math.floor(s / 3600))}:${dois(Math.floor((s % 3600) / 60))}:${dois(s % 60)}`;
}

function usePreco() {
  const regiao = useRegiaoPasse();
  return { regiao, texto: regiao.regiao === "int" ? `US$ ${precoUsd().toFixed(2)}` : `R$ ${precoPasse().toFixed(2).replace(".", ",")}` };
}

/** Abre o compartilhamento do celular; no computador, o WhatsApp Web */
export function avisarGalera(t: (s: string) => string, origem: string) {
  evento("liberado_compartilhar", { origem });
  const texto = t("O Passe Leonida do Rota Leonida tá grátis só até hoje às 23:59: plano de jogo, carros que mais valem, melhores armas e o que não dá pra perder no GTA 6.");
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
  const resta = useResta();
  const { regiao, texto: preco } = usePreco();
  const contaNuvem = useConta();
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && passe.fechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  const garantir = async () => {
    evento("liberado_garantir");
    setOcupado(true);
    setAviso(null);
    const r = await comprarPasse(regiao.regiao);
    if (r === "erro") setAviso(t("Não deu para abrir o pagamento agora. Tente de novo em instantes."));
    if (r === "indisponivel") setAviso(t("O pagamento ainda não está disponível. Volte em breve."));
    if (r !== "redirecionando" && r !== "login") setOcupado(false);
  };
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
            <Timer size={18} aria-hidden /> {t("Último dia")}
          </p>
          <h2 id="liberado-titulo" className="liberado__titulo">
            {t("O Passe grátis acaba")} <em>{t("hoje às 23:59")}</em>
          </h2>
          {resta !== null && resta > 0 && (
            <p className="liberado__relogio" aria-live="off">
              {relogio(resta)}
            </p>
          )}
          <p className="passe-sub">
            {t("Depois disso, o Passe volta a ser pago. Garanta o teu agora por {p}, pagamento único: é teu para sempre, sem mensalidade.", { p: preco })}
          </p>
          <ul className="passe-lista">
            {LIBERADO_INCLUI.map((b) => (
              <li key={b}>
                <Check size={16} strokeWidth={3} aria-hidden /> {t(b)}
              </li>
            ))}
          </ul>
          <button className="btn btn-principal passe-cta" onClick={garantir} disabled={ocupado}>
            <Crown size={18} aria-hidden /> {ocupado ? t("Abrindo o pagamento…") : t("Garantir meu Passe por {p}", { p: preco })}
          </button>
          <button
            className="btn plano-testar"
            onClick={() => {
              evento("liberado_usar");
              passe.fechar();
            }}
          >
            {t("Continuar no grátis até 23:59")}
          </button>
          {!contaNuvem.usuario && <p className="passe-nota">{t("Você entra com o Google antes de pagar: o Passe fica na sua conta e vale em qualquer aparelho.")}</p>}
          {aviso && (
            <p className="passe-nota passe-nota--aviso" role="alert">
              {aviso}
            </p>
          )}
          <button className="passe-depois" onClick={() => avisarGalera(t, "tela")}>
            <Share2 size={14} aria-hidden /> {t("Avisar a galera antes que acabe")}
          </button>
          {!logado && conta.loginLigado && (
            <button
              className="passe-depois passe-depois--fraco"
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

/** Faixa fixa no rodapé durante a liberação, com a contagem regressiva */
export function FaixaLiberado() {
  const t = useT();
  const comprado = useTemPasseComprado();
  const resta = useResta();
  const [fechada, setFechada] = useState(true);
  useEffect(() => {
    try {
      setFechada(sessionStorage.getItem(CHAVE_FAIXA) === "1");
    } catch {
      setFechada(false);
    }
  }, []);
  if (!liberadoAgora() || comprado || fechada || resta === null || resta <= 0) return null;
  return (
    <div className="passe-faixa passe-faixa--liberado" role="status">
      <button className="passe-faixa__texto" onClick={() => passe.abrir("liberado")}>
        <Timer size={14} aria-hidden /> {t("PASSE GRÁTIS ACABA EM")} <b className="liberado__mini-relogio">{relogio(resta)}</b>
      </button>
      <button onClick={() => passe.abrir("liberado")}>{t("Garantir o meu")}</button>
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
  const resta = useResta();
  const { texto: preco } = usePreco();
  if (!liberadoAgora() || comprado || resta === null || resta <= 0) return null;
  return (
    <div className="cartao-passe cartao-liberado">
      <span className="cartao-passe__topo">
        <span className="cartao-passe__selo">
          <Timer size={14} aria-hidden /> {t("Grátis até 23:59")}
        </span>
        <span className="cartao-passe__preco liberado__mini-relogio">{relogio(resta)}</span>
      </span>
      <b className="cartao-passe__titulo">
        {t("Último dia do Passe")} <em>{t("de graça")}</em>
      </b>
      <span className="cartao-passe__lista">
        <span>{t("Depois de hoje, o Passe volta a ser pago. Garanta o teu por {p}, pagamento único, teu para sempre.", { p: preco })}</span>
      </span>
      <button type="button" className="cartao-passe__cta" onClick={() => passe.abrir("liberado")}>
        <Crown size={16} aria-hidden /> {t("Garantir por {p}", { p: preco })}
      </button>
    </div>
  );
}
