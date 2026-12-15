"use client";
// "Comece por aqui": aparece para quem tem conta mas ainda não marcou nenhum achado.
// Três passos curtos que levam ao que o site tem de mais útil; some ao fechar ou ao marcar o 1º achado.
import { useEffect, useState } from "react";
import { MapPin, Sparkles, Timer, X } from "lucide-react";
import { useBloqueado, useLogado, useTesteAte } from "@/lib/passe";
import { testarPasse } from "@/lib/nuvem";
import { evento } from "@/lib/eventos";
import { useT } from "@/lib/idioma";

const CHAVE = "rotaleonida:comece-aqui:fechado";

export function ComeceAqui({ totalAchados, onVerMapa }: { totalAchados: number; onVerMapa(): void }) {
  const t = useT();
  const logado = useLogado();
  const bloqueado = useBloqueado();
  const testeAte = useTesteAte();
  const [fechado, setFechado] = useState(true);
  useEffect(() => {
    try {
      setFechado(localStorage.getItem(CHAVE) === "1");
    } catch {
      setFechado(false);
    }
  }, []);
  const mostrar = logado && !fechado && totalAchados === 0;
  useEffect(() => {
    if (mostrar) evento("comece_aqui_visto");
  }, [mostrar]);
  if (!mostrar) return null;
  const fechar = () => {
    setFechado(true);
    try {
      localStorage.setItem(CHAVE, "1");
    } catch {}
  };
  const abrirPlano = () => {
    evento("comece_aqui_plano");
    const el = document.getElementById("plano-jogo") as HTMLDetailsElement | null;
    if (el) {
      el.open = true;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };
  return (
    <section className="comece-aqui" aria-label={t("Comece por aqui")}>
      <button className="icone-btn comece-aqui__fechar" onClick={fechar} aria-label={t("Fechar")}>
        <X size={16} />
      </button>
      <b>{t("Comece por aqui")}</b>
      <p className="dica">{t("Três passos para tirar proveito do mapa no teu jogo.")}</p>
      <ol>
        <li>
          <button onClick={abrirPlano}>
            <Sparkles size={16} aria-hidden />
            <span>
              <b>{t("Abra teu plano de jogo")}</b>
              <small>{t("Diga em que capítulo você está e veja o que dá mais dinheiro e o que não pode perder.")}</small>
            </span>
          </button>
        </li>
        <li>
          <button
            onClick={() => {
              evento("comece_aqui_mapa");
              onVerMapa();
            }}
          >
            <MapPin size={16} aria-hidden />
            <span>
              <b>{t("Marque o primeiro achado")}</b>
              <small>{t("Toque num ponto do mapa e marque como achado. Teu progresso fica salvo na conta.")}</small>
            </span>
          </button>
        </li>
        {bloqueado && !testeAte && (
          <li>
            <button
              onClick={() => {
                evento("comece_aqui_teste");
                testarPasse();
              }}
            >
              <Timer size={16} aria-hidden />
              <span>
                <b>{t("Teste o Passe grátis por 24 horas")}</b>
                <small>{t("Plano completo, rankings, rotas e mapa offline, sem pagar nada.")}</small>
              </span>
            </button>
          </li>
        )}
      </ol>
    </section>
  );
}
