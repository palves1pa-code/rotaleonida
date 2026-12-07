import type { Metadata } from "next";
import { PaginaEn } from "@/components/PaginaEn";
import { IndiceColecoes } from "@/components/colecao/IndiceColecoes";

export const metadata: Metadata = {
  title: "GTA 6 collections: watches, unique looks and trading cards locations",
  description:
    "Every Ark Royal, Crowex and Novak Laurent watch, unique hairstyles, tattoos and all 18 trading card sets in GTA 6: where to find each one, with photos, a map and a route.",
  alternates: { canonical: "/en/collections", languages: { "pt-BR": "/colecoes", en: "/en/collections" } },
  openGraph: { locale: "en_US" },
};

export default function CollectionsEn() {
  return (
    <PaginaEn pt="/colecoes">
      <IndiceColecoes en />
    </PaginaEn>
  );
}
