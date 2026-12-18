"use client";
// Pop-up "Novidades": aparece uma vez a cada versão nova para quem já tinha visitado o site.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Sparkles, X } from "lucide-react";
import { ULTIMA, dataBr, rotuloItem, textoItem, tituloVersao, totalIncluido } from "@/lib/novidades";
import { evento } from "@/lib/eventos";
import { useIdioma, useT } from "@/lib/idioma";
import { formatarNumero } from "@/lib/texto";

const CHAVE = "rotaleonida:novidades:visto";

// Lido ao carregar o módulo, antes de qualquer componente gravar algo: diz se a pessoa já visitou o site antes.
const JA_VISITOU = (() => {
  try {
    if (typeof window === "undefined") return false;
    for (let k = 0; k < localStorage.length; k++) {
      const nome = localStorage.key(k) ?? "";
      if (nome.startsWith("rotaleonida:") && nome !== CHAVE && !nome.startsWith("rotaleonida:tutorial:")) return true;
    }
  } catch {}
  return false;
})();

export function Novidades() {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const idioma = useIdioma();
  const t = useT();

  useEffect(() => {
    if (!ULTIMA || caminho?.startsWith("/en") || caminho?.startsWith("/admin") || caminho === "/novidades") return;
    let visto: string | null = null;
    try {
      visto = localStorage.getItem(CHAVE);
    } catch {
      return;
    }
    if (visto === ULTIMA.versao) return;
    if (!JA_VISITOU) {
      // Primeira visita: tudo é novo, então só anota a versão (a pessoa vê as boas-vindas)
      try {
        localStorage.setItem(CHAVE, ULTIMA.versao);
      } catch {}
      return;
    }
    const q = new URLSearchParams(window.location.search);
    if (q.has("p") || q.has("rota") || q.has("marcar")) return;
    let vivo = true;
    let espera: ReturnType<typeof setTimeout>;
    const tentar = () => {
      if (!vivo) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        espera = setTimeout(tentar, 800);
        return;
      }
      setAberto(true);
      evento("novidades_auto", { versao: ULTIMA.versao });
    };
    espera = setTimeout(tentar, 900);
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
  }, [caminho]);

  useEffect(() => {
    if (aberto) botao.current?.focus({ preventScroll: true });
  }, [aberto]);

  if (!aberto) return null;
  const fechar = () => {
    try {
      localStorage.setItem(CHAVE, ULTIMA.versao);
    } catch {}
    setAberto(false);
  };
  const total = totalIncluido(ULTIMA);

  return (
    <div className="novidades" role="dialog" aria-modal="true" aria-labelledby="novidades-titulo" onClick={fechar}>
      <div className="novidades__caixa" onClick={(e) => e.stopPropagation()}>
        <div className="novidades__topo">
          <span className="rotulo-placa">
            <Sparkles size={14} aria-hidden /> {t("Versão {v} · {data}", { v: ULTIMA.versao, data: dataBr(ULTIMA.data, idioma) })}
          </span>
          <button className="icone-btn" onClick={fechar} aria-label={t("Fechar novidades")}>
            <X size={18} />
          </button>
        </div>
        <h2 id="novidades-titulo">{t("Novidades no mapa")}</h2>
        <p className="novidades__resumo">
          {tituloVersao(ULTIMA, idioma)}. <b>{t("{n} novidades, com {total} itens incluídos.", { n: ULTIMA.itens.length, total: formatarNumero(total) })}</b>
        </p>
        <ul className="novidades__lista">
          {ULTIMA.itens.map((i) => {
            const corpo = (
              <>
                <span className="novidades__emoji" aria-hidden>
                  {i.emoji}
                </span>
                <span className="novidades__txt">{textoItem(i, idioma)}</span>
                {i.qtd && i.qtd > 1 ? (
                  <span className="novidades__qtd">
                    +{formatarNumero(i.qtd)} <small>{rotuloItem(i, idioma)}</small>
                  </span>
                ) : (
                  <span className="novidades__qtd novidades__qtd--novo">{t("novo")}</span>
                )}
              </>
            );
            return (
              <li key={i.texto}>
                {i.link ? (
                  <Link prefetch={false} href={i.link} onClick={() => { evento("novidades_link", { link: i.link ?? "" }); fechar(); }}>
                    {corpo}
                    <ChevronRight size={16} aria-hidden className="novidades__seta" />
                  </Link>
                ) : (
                  <div>{corpo}</div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="novidades__acoes">
          <Link prefetch={false} className="btn" href="/novidades" onClick={fechar}>
            {t("Ver todas as versões")}
          </Link>
          <button ref={botao} className="btn btn-principal" onClick={fechar}>
            {t("Bora jogar")}
          </button>
        </div>
      </div>
    </div>
  );
}
