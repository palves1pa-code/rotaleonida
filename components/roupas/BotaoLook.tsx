"use client";
import { useRouter } from "next/navigation";
import { Check, Shirt } from "lucide-react";
import { evento } from "@/lib/eventos";
import { outfit, useOutfit } from "@/lib/outfit";
import { abrirAba } from "@/components/estudio/Estudio";

/** Carrega o look no montador. Na página /outfit rola até o resumo; nas outras, vai para /outfit. */
export function BotaoLook({ nome, pecas, naPaginaOutfit }: { nome: string; pecas: string[]; naPaginaOutfit: boolean }) {
  const atual = useOutfit();
  const router = useRouter();
  const carregado = atual.nome === nome && atual.pecas.length === pecas.length && pecas.every((s) => atual.pecas.includes(s));
  const usar = () => {
    evento("outfit_look_filme", { look: nome });
    outfit.definir({ nome, pecas });
    if (naPaginaOutfit) {
      abrirAba("montar");
      requestAnimationFrame(() => document.getElementById("seu-outfit")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
    else router.push("/outfit#seu-outfit");
  };
  return (
    <button type="button" className={`btn ${carregado ? "btn-tenho" : "btn-principal"} look-card__btn`} onClick={usar}>
      {carregado ? <Check size={18} aria-hidden /> : <Shirt size={18} aria-hidden />}
      {carregado ? "Carregado no outfit" : "Usar este look"}
    </button>
  );
}
