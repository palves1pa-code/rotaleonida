import type { Metadata } from "next";
import { AppMapa } from "@/components/AppMapa";
import { BoasVindas } from "@/components/BoasVindas";
import { PONTOS } from "@/lib/dados";

export const metadata: Metadata = { alternates: { canonical: "/", languages: { "pt-BR": "/", en: "/en" } } };

export default function Inicio() {
  return (
    <>
      <h1 className="so-leitor">Rota Leonida: mapa interativo de Leonida em português</h1>
      <AppMapa />
      <BoasVindas totalPontos={PONTOS.length} />
    </>
  );
}
