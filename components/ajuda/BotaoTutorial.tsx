"use client";
// Botão "?" do topo: reabre o tutorial da página atual (só aparece onde há tutorial).
import { usePathname } from "next/navigation";
import { CircleHelp } from "lucide-react";
import { tutorialDaRota } from "@/lib/tutoriais";
import { EVENTO_TUTORIAL } from "./Tutorial";

export function BotaoTutorial() {
  const tutorial = tutorialDaRota(usePathname());
  if (!tutorial) return null;
  return (
    <button
      type="button"
      className="icone-btn topo-sobre botao-tutorial"
      data-botao-tutorial
      onClick={() => window.dispatchEvent(new Event(EVENTO_TUTORIAL))}
      aria-label={`Como usar: ${tutorial.nome}`}
      title="Como usar esta página"
    >
      <CircleHelp size={20} />
    </button>
  );
}
