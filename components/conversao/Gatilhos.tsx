"use client";
// Convites para criar conta (grátis) e para o Passe:
// - ao tentar marcar algo sem conta (lib/progresso/local.ts chama conta.exigir)
// - na entrada: depois de alguns segundos, para quem ainda não entrou (no máximo a cada 2 dias)
// - na saída: mouse saindo pelo topo (computador) ou rolagem rápida para cima (celular), 1 vez por dia
// Tudo verdadeiro: o prazo do preço de lançamento é o de lib/passe-preco.ts.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Cloud, Crown, Download, Map as IconeMapa, Smartphone, X } from "lucide-react";
import { conta, passe, useContaPedida, useLogado, useTemPasse, type MotivoConta } from "@/lib/passe";
import { entrarComGoogle, guardarRefDaUrl } from "@/lib/nuvem";
import { lancamentoAtivo, PRECO_CHEIO, PRECO_USD_CHEIO, precoPasse, precoUsd } from "@/lib/passe-preco";
import { useRegiaoPasse } from "@/lib/passe-regiao";
import { useInstalarApp } from "@/lib/offline";
import { evento } from "@/lib/eventos";
import { useT } from "@/lib/idioma";
import { formatarNumero } from "@/lib/texto";
import { ContagemLancamento } from "../Paywall";

const CHAVE_ENTRADA = "rotaleonida:convite-conta";
const CHAVE_SAIDA = "rotaleonida:convite-saida";
const DIA = 86_400_000;

const ler = (k: string) => {
  try {
    return Number(localStorage.getItem(k) ?? 0);
  } catch {
    return Date.now();
  }
};
const gravar = (k: string) => {
  try {
    localStorage.setItem(k, String(Date.now()));
  } catch {}
};
const outroDialogoAberto = () => Boolean(document.querySelector('[role=dialog][aria-modal="true"]'));
const linkDireto = () => {
  const q = new URLSearchParams(window.location.search);
  return q.has("p") || q.has("rota") || q.has("marcar");
};

const TITULOS: Record<MotivoConta, [string, string]> = {
  progresso: ["Crie sua conta grátis para marcar", "Marque o que já achou e acompanhe seu progresso, salvo na nuvem."],
  favoritos: ["Crie sua conta grátis para salvar favoritos", "Seus favoritos ficam na sua conta, em qualquer aparelho."],
  entrada: ["Não perca nada do que já achou", "Com uma conta grátis, seu progresso fica salvo na nuvem. Troque de celular ou jogue no PC sem perder nada."],
  saida: ["", ""],
};

export function Gatilhos({ locais }: { locais: number }) {
  const t = useT();
  const pedida = useContaPedida();
  const logado = useLogado();
  const temPasse = useTemPasse();
  const caminho = usePathname();
  const fora = caminho?.startsWith("/admin");

  useEffect(() => guardarRefDaUrl(), []);

  // entrada
  useEffect(() => {
    if (fora || !conta.loginLigado || logado || temPasse) return;
    if (Date.now() - ler(CHAVE_ENTRADA) < 2 * DIA) return;
    const id = setInterval(() => {
      if (document.hidden || outroDialogoAberto() || linkDireto()) return;
      clearInterval(id);
      gravar(CHAVE_ENTRADA);
      conta.pedir("entrada");
    }, 12_000);
    return () => clearInterval(id);
  }, [fora, logado, temPasse]);

  // saída
  useEffect(() => {
    if (fora || (temPasse && logado)) return;
    const inicio = Date.now();
    let ultimo = { y: window.scrollY, t: Date.now() };
    let maisFundo = 0;
    const disparar = (como: string) => {
      if (Date.now() - inicio < 15_000 || outroDialogoAberto()) return;
      if (Date.now() - ler(CHAVE_SAIDA) < DIA) return;
      gravar(CHAVE_SAIDA);
      evento("convite_saida", { como });
      conta.pedir("saida");
    };
    const mouse = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) disparar("mouse");
    };
    const rolar = () => {
      const agora = { y: window.scrollY, t: Date.now() };
      maisFundo = Math.max(maisFundo, agora.y);
      const subiu = ultimo.y - agora.y;
      const rapido = agora.t - ultimo.t < 400;
      if (subiu > 220 && rapido && maisFundo > 900) disparar("rolagem");
      ultimo = agora;
    };
    document.addEventListener("mouseout", mouse);
    window.addEventListener("scroll", rolar, { passive: true });
    return () => {
      document.removeEventListener("mouseout", mouse);
      window.removeEventListener("scroll", rolar);
    };
  }, [fora, temPasse, logado]);

  // fecha sozinho quando o login termina
  useEffect(() => {
    if (logado && pedida && pedida !== "saida") conta.fechar();
  }, [logado, pedida]);

  if (!pedida) return null;
  return pedida === "saida" ? <ConviteSaida locais={locais} /> : <ConviteConta motivo={pedida} t={t} />;
}

function Moldura({ children, rotulo }: { children: React.ReactNode; rotulo: string }) {
  const t = useT();
  const botao = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    botao.current?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && conta.fechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  return (
    <div className="passe-fundo convite-fundo" role="dialog" aria-modal="true" aria-label={rotulo} onClick={conta.fechar}>
      <div className="passe-caixa convite-caixa" onClick={(e) => e.stopPropagation()}>
        <button ref={botao} className="icone-btn passe-fechar convite-fechar" onClick={conta.fechar} aria-label={t("Fechar")}>
          <X size={20} />
        </button>
        {children}
      </div>
    </div>
  );
}

function BotaoGoogle({ texto, motivo }: { texto: string; motivo: string }) {
  return (
    <button
      className="btn btn-principal convite-google"
      onClick={() => {
        evento("conta_convite_entrar", { motivo });
        entrarComGoogle();
      }}
    >
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      {texto}
    </button>
  );
}

function ConviteConta({ motivo, t }: { motivo: Exclude<MotivoConta, "saida">; t: ReturnType<typeof useT> }) {
  const [titulo, sub] = TITULOS[motivo];
  return (
    <Moldura rotulo={t(titulo)}>
      <div className="convite-corpo">
        <span className="passe-selo convite-selo">
          <Cloud size={14} aria-hidden /> {t("Conta grátis")}
        </span>
        <h2>{t(titulo)}</h2>
        <p className="passe-sub">{t(sub)}</p>
        <ul className="passe-lista">
          {[
            "Locais achados, missões e colecionáveis marcados",
            "Favoritos e conquistas",
            "Salvo na nuvem: celular, PC ou segunda tela",
            "Grátis, com um toque no Google",
          ].map((b) => (
            <li key={b}>
              <Check size={16} strokeWidth={3} aria-hidden /> {t(b)}
            </li>
          ))}
        </ul>
        <BotaoGoogle texto={t("Entrar com Google")} motivo={motivo} />
        <button className="convite-depois" onClick={conta.fechar}>
          {t("Agora não")}
        </button>
      </div>
    </Moldura>
  );
}

function ConviteSaida({ locais }: { locais: number }) {
  const t = useT();
  const logado = useLogado();
  const temPasse = useTemPasse();
  const app = useInstalarApp();
  const regiao = useRegiaoPasse();
  const int = regiao.regiao === "int";
  const preco = int ? `US$ ${precoUsd().toFixed(2)}` : `R$ ${precoPasse().toFixed(2).replace(".", ",")}`;
  const cheio = int ? `US$ ${PRECO_USD_CHEIO.toFixed(2)}` : `R$ ${PRECO_CHEIO.toFixed(2).replace(".", ",")}`;
  const promo = lancamentoAtivo();
  return (
    <Moldura rotulo={t("Antes de sair")}>
      <div className="convite-corpo">
        <span className="passe-selo convite-selo">
          <IconeMapa size={14} aria-hidden /> {t("Antes de sair")}
        </span>
        <h2>{t("Leonida tem {n} locais esperando por você", { n: formatarNumero(locais) })}</h2>
        {!temPasse && (
          <div className="convite-oferta">
            <p>
              <Crown size={16} aria-hidden /> <b>Passe Leonida</b>: {t("rotas prontas, ranking dos carros, pinos ilimitados e mapa offline.")}
            </p>
            <p className="convite-preco">
              {promo && <s>{cheio}</s>} <b>{preco}</b> <small>{t("pagamento único")}</small>
            </p>
            {promo && (
              <p className="convite-prazo">
                <ContagemLancamento />
              </p>
            )}
            <button
              className="btn btn-principal"
              onClick={() => {
                evento("convite_saida_passe");
                conta.fechar();
                passe.abrir("completo");
              }}
            >
              <Crown size={16} aria-hidden /> {promo ? t("Garantir o preço de lançamento") : t("Ver o Passe")}
            </button>
          </div>
        )}
        {!logado && conta.loginLigado && (
          <div className="convite-bloco">
            <p>{t("Ou crie sua conta grátis e continue de onde parou quando voltar.")}</p>
            <BotaoGoogle texto={t("Criar conta grátis")} motivo="saida" />
          </div>
        )}
        {!app.instalado && (app.podeInstalar || app.ios) && (
          <div className="convite-bloco">
            {app.podeInstalar ? (
              <button className="chip" onClick={() => app.instalar()}>
                <Download size={15} aria-hidden /> {t("Instalar o app e voltar com um toque")}
              </button>
            ) : (
              <p>
                <Smartphone size={15} aria-hidden /> {t("No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início.")}
              </p>
            )}
          </div>
        )}
        <button className="convite-depois" onClick={conta.fechar}>
          {t("Agora não")}
        </button>
      </div>
    </Moldura>
  );
}
