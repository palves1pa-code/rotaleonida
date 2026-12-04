"use client";
// Botão "Já achei" na página de um item: mesmo progresso do mapa e dos guias.
import { Check, Circle } from "lucide-react";
import { progresso, useAchados } from "@/lib/progresso";

export function MarcarAchado({ id, textos = ["Já achei", "Achado"] }: { id: string; textos?: [string, string] }) {
  const achados = useAchados();
  const feito = achados.has(id);
  return (
    <button
      type="button"
      className={`btn btn-principal btn-achado${feito ? " feito" : ""}`}
      aria-pressed={feito}
      onClick={() => progresso.definir(id, !feito)}
    >
      {feito ? <Check size={16} aria-hidden /> : <Circle size={16} aria-hidden />} {feito ? textos[1] : textos[0]}
    </button>
  );
}
