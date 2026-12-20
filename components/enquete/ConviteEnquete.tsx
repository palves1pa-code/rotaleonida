"use client";
// Cartão discreto (não bloqueia a tela) convidando quem está logado a responder a enquete.
// Aparece depois de 40 s de uso, se a pessoa ainda não respondeu; "Agora não" adia 3 dias.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useConta } from "@/lib/nuvem";
import { minhaResposta } from "@/lib/enquete";
import { Enquete, marcarEnquete } from "./Enquete";

const CHAVE = "rotaleonida:enquete";
const DIA = 86_400_000;

function adiada() {
  try {
    const v = localStorage.getItem(CHAVE);
    if (v === "feita") return true;
    return v ? Date.now() - Number(v) < 3 * DIA : false;
  } catch {
    return true;
  }
}

export function ConviteEnquete() {
  const { usuario } = useConta();
  const caminho = usePathname() ?? "";
  const [aberto, setAberto] = useState(false);
  const fora = caminho.startsWith("/admin") || caminho.startsWith("/enquete") || caminho.startsWith("/passe");

  useEffect(() => {
    if (!usuario || fora || adiada()) return;
    let vivo = true;
    const id = setTimeout(async () => {
      if (document.querySelector('[role=dialog][aria-modal="true"]')) return;
      const r = await minhaResposta();
      if (!vivo) return;
      if (r?.quer) return marcarEnquete("feita");
      setAberto(true);
    }, 40_000);
    return () => {
      vivo = false;
      clearTimeout(id);
    };
  }, [usuario, fora]);

  if (!aberto) return null;
  const fechar = () => {
    marcarEnquete(String(Date.now()));
    setAberto(false);
  };
  return (
    <aside className="enq-cartao" aria-label="Enquete rápida">
      <div className="enq-cartao__topo">
        <b>3 perguntas rápidas</b>
        <button type="button" className="icone-btn" aria-label="Agora não" onClick={fechar}><X size={18} /></button>
      </div>
      <Enquete compacta aoTerminar={() => setAberto(false)} />
      <button type="button" className="enq-depois" onClick={fechar}>Agora não</button>
    </aside>
  );
}
