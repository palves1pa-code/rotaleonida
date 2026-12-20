import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { Enquete } from "@/components/enquete/Enquete";

export const metadata: Metadata = {
  title: "Enquete: o que você quer ver no Rota Leonida?",
  description: "Três perguntas rápidas para decidir o que vem primeiro no Rota Leonida.",
  alternates: { canonical: "/enquete" },
  robots: { index: false },
};

export default function PaginaEnquete() {
  return (
    <Pagina>
      <span className="rotulo-placa">Enquete · 3 perguntas</span>
      <h1>O que você quer ver no Rota Leonida?</h1>
      <p>Sua resposta decide o que a gente faz primeiro. Só aparece para quem está logado, e ninguém vê a resposta de ninguém.</p>
      <Enquete />
    </Pagina>
  );
}
