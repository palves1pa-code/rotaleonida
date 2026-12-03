"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";
import { definirIdioma, IDIOMAS, useIdioma, useT } from "@/lib/idioma";

/** Botão de idioma do topo do mapa: PT, EN, ES */
export function SeletorIdioma() {
  const idioma = useIdioma();
  const t = useT();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const atual = IDIOMAS.find((i) => i.id === idioma) ?? IDIOMAS[0];

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  return (
    <div className="idioma" ref={caixa}>
      <button
        type="button"
        className="icone-btn idioma__botao"
        aria-haspopup="true"
        aria-expanded={aberto}
        aria-label={t("Idioma: {nome}", { nome: atual.nome })}
        title={t("Idioma")}
        onClick={() => setAberto((v) => !v)}
      >
        <Languages size={18} aria-hidden />
        <b>{atual.sigla}</b>
      </button>
      {aberto && (
        <ul className="idioma__lista" role="menu">
          {IDIOMAS.map((i) => (
            <li key={i.id} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={i.id === idioma}
                lang={i.id === "pt" ? "pt-BR" : i.id}
                onClick={() => {
                  definirIdioma(i.id);
                  setAberto(false);
                }}
              >
                <b>{i.sigla}</b> {i.nome}
                {i.id === idioma && <Check size={16} aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
