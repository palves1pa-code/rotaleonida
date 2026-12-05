"use client";
// Tutorial passo a passo da página: aparece uma vez (depois de outros pop-ups fecharem) e reabre pelo botão "?".
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { tutorialDaRota } from "@/lib/tutoriais";
import { evento } from "@/lib/eventos";
import { useIdioma } from "@/lib/idioma";

export const EVENTO_TUTORIAL = "rl:tutorial";
const chave = (id: string) => `rotaleonida:tutorial:${id}`;

/** Outro pop-up aberto (boas-vindas, novidades, passe, sugestão)? */
const outroPopupAberto = () => !!document.querySelector('[role="dialog"][aria-modal="true"]:not(.tutorial)');

function visivel(el: Element | null): el is HTMLElement {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
}

/** Primeiro elemento visível que casa com o seletor (no celular e no computador o mesmo item pode estar em lugares diferentes) */
const acharAlvo = (seletor?: string) => (seletor ? ([...document.querySelectorAll(seletor)].find(visivel) ?? null) : null);

interface Caixa {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function Tutorial() {
  const caminho = usePathname();
  const tutorial = tutorialDaRota(caminho);
  const [aberto, setAberto] = useState(false);
  const [passo, setPasso] = useState(0);
  const [alvo, setAlvo] = useState<Caixa | null>(null);
  const idioma = useIdioma();

  // Abre sozinho na primeira visita à página
  useEffect(() => {
    setAberto(false);
    if (!tutorial || idioma !== "pt") return; // textos só em português por enquanto
    try {
      if (localStorage.getItem(chave(tutorial.id))) return;
    } catch {
      return;
    }
    const q = new URLSearchParams(window.location.search);
    if (q.has("p") || q.has("rota") || q.has("marcar")) return; // veio por link direto: não atrapalha
    let vivo = true;
    let espera: ReturnType<typeof setTimeout>;
    const tentar = () => {
      if (!vivo) return;
      if (outroPopupAberto() || document.visibilityState !== "visible") {
        espera = setTimeout(tentar, 800);
        return;
      }
      setPasso(0);
      setAberto(true);
      evento("tutorial_auto", { pagina: tutorial.id });
    };
    espera = setTimeout(tentar, 1800);
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
  }, [tutorial, idioma]);

  // Reabre pelo botão "?"
  useEffect(() => {
    const abrir = () => {
      if (!tutorial) return;
      setPasso(0);
      setAberto(true);
      evento("tutorial_botao", { pagina: tutorial.id });
    };
    window.addEventListener(EVENTO_TUTORIAL, abrir);
    return () => window.removeEventListener(EVENTO_TUTORIAL, abrir);
  }, [tutorial]);

  const atual = aberto && tutorial ? tutorial.passos[passo] : null;

  // Posição do destaque: acompanha rolagem e redimensionamento
  const medir = useCallback(() => {
    if (!atual?.alvo) return setAlvo(null);
    const el = acharAlvo(atual.alvo);
    if (!el) return setAlvo(null);
    const r = el.getBoundingClientRect();
    setAlvo({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [atual]);

  useLayoutEffect(() => {
    if (!atual) return;
    const el = acharAlvo(atual.alvo);
    if (el) {
      const r = el.getBoundingClientRect();
      const fora = r.top < 70 || r.bottom > window.innerHeight - 220;
      if (fora) el.scrollIntoView({ block: r.height > window.innerHeight * 0.5 ? "start" : "center", behavior: "instant" as ScrollBehavior });
    }
    medir();
    const t = setTimeout(medir, 350);
    window.addEventListener("resize", medir);
    window.addEventListener("scroll", medir, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", medir);
      window.removeEventListener("scroll", medir, true);
    };
  }, [atual, medir]);

  const fechar = useCallback(
    (concluiu: boolean) => {
      if (tutorial) {
        try {
          localStorage.setItem(chave(tutorial.id), "1");
        } catch {}
        evento(concluiu ? "tutorial_fim" : "tutorial_pular", { pagina: tutorial.id, passo: passo + 1 });
      }
      setAberto(false);
    },
    [tutorial, passo],
  );

  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar(false);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [aberto, fechar]);

  if (!atual || !tutorial) return null;
  const total = tutorial.passos.length;
  const ultimo = passo === total - 1;

  // Caixa abaixo do alvo se couber; senão acima; sem alvo, no centro
  const M = 8;
  let estiloCaixa: React.CSSProperties = {};
  if (alvo) {
    const alturaCaixa = 240;
    const embaixo = window.innerHeight - (alvo.top + alvo.height + M);
    const emCima = alvo.top - M;
    if (embaixo >= alturaCaixa) estiloCaixa = { top: alvo.top + alvo.height + M + 6 };
    else if (emCima >= alturaCaixa) estiloCaixa = { bottom: window.innerHeight - alvo.top + M + 6 };
    else estiloCaixa = { bottom: 12 }; // alvo grande: a caixa fica por cima, no rodapé
  }

  return (
    <div className={`tutorial ${alvo ? "" : "tutorial--centro"}`} role="dialog" aria-modal="true" aria-labelledby="tutorial-titulo">
      {alvo ? (
        <div
          className="tutorial__holofote"
          style={{ top: alvo.top - M, left: alvo.left - M, width: alvo.width + M * 2, height: alvo.height + M * 2 }}
          aria-hidden
        />
      ) : (
        <div className="tutorial__fundo" aria-hidden />
      )}
      <div className="tutorial__caixa" style={estiloCaixa}>
        <div className="tutorial__topo">
          <span className="tutorial__passo">
            {tutorial.nome} · passo {passo + 1} de {total}
          </span>
          <button className="icone-btn" onClick={() => fechar(false)} aria-label="Fechar tutorial">
            <X size={18} />
          </button>
        </div>
        <h2 id="tutorial-titulo">{atual.titulo}</h2>
        <p>{atual.texto}</p>
        <div className="tutorial__pontos" aria-hidden>
          {tutorial.passos.map((_, k) => (
            <i key={k} className={k === passo ? "ativo" : ""} />
          ))}
        </div>
        <div className="tutorial__acoes">
          {passo > 0 ? (
            <button className="btn" onClick={() => setPasso(passo - 1)}>
              <ChevronLeft size={18} aria-hidden /> Voltar
            </button>
          ) : (
            <button className="btn" onClick={() => fechar(false)}>
              Pular
            </button>
          )}
          <button className="btn btn-principal" onClick={() => (ultimo ? fechar(true) : setPasso(passo + 1))} autoFocus>
            {ultimo ? "Entendi" : "Próximo"} {!ultimo && <ChevronRight size={18} aria-hidden />}
          </button>
        </div>
      </div>
    </div>
  );
}
