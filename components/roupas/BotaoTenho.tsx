"use client";
import { Check } from "lucide-react";
import { progresso, useAchados } from "@/lib/progresso";

/** Marca a peça como "tenho" (mesma chave usada no cartão da loja no mapa) */
export function BotaoTenho({ slug }: { slug: string }) {
  const achados = useAchados();
  const chave = `peca:${slug}`;
  const tem = achados.has(chave);
  return (
    <button className={`btn ${tem ? "btn-principal" : ""} btn-tenho`} aria-pressed={tem} onClick={() => progresso.definir(chave, !tem)}>
      <span className={`caixa ${tem ? "marcada" : ""}`} aria-hidden>
        {tem && <Check size={14} strokeWidth={3} />}
      </span>
      {tem ? "Você tem esta peça" : "Marcar que tenho"}
    </button>
  );
}
