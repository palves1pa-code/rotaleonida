"use client";
// Botão "?" do topo: reabre o tutorial da página atual (só aparece onde há tutorial).
import { usePathname } from "next/navigation";
import { CircleHelp } from "lucide-react";
import { tutorialDaRota } from "@/lib/tutoriais";
import { EVENTO_TUTORIAL } from "./Tutorial";
import { useT } from "@/lib/idioma";

export function BotaoTutorial() {
  const tutorial = tutorialDaRota(usePathname());
  const t = useT();
  if (!tutorial) return null;
  return (
    <button
      type="button"
      className="icone-btn topo-sobre botao-tutorial"
      data-botao-tutorial
      onClick={() => window.dispatchEvent(new Event(EVENTO_TUTORIAL))}
      aria-label={t("Como usar: {nome}", { nome: t(tutorial.nome) })}
      title={t("Como usar esta página")}
    >
      <CircleHelp size={20} />
    </button>
  );
}
