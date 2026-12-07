import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { IndiceColecoes } from "@/components/colecao/IndiceColecoes";

export const metadata: Metadata = {
  title: "Coleções do GTA 6: relógios, visuais únicos e cartas, com mapa",
  description: "Todos os relógios Ark Royal, Crowex e Novak Laurent, penteados, tatuagens e as 18 séries de cartas do GTA 6: onde fica cada um, com foto, mapa e rota.",
  alternates: { canonical: "/colecoes", languages: { "pt-BR": "/colecoes", en: "/en/collections" } },
};

export default function Colecoes() {
  return (
    <Pagina>
      <IndiceColecoes en={false} />
    </Pagina>
  );
}
