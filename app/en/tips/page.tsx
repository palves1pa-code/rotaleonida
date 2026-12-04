import type { Metadata } from "next";
import { PaginaEn } from "@/components/PaginaEn";
import { ListaDicas } from "@/components/ConteudoDica";
import { JsonLd, listaDeItens, trilha } from "@/components/JsonLd";
import { DICAS, urlDica } from "@/lib/dicas";

export const metadata: Metadata = {
  title: "GTA 6 guides: money, rare cars, garages and collectibles",
  description: "Answers backed by map data: how to make money, the most valuable rare cars, cheapest garages, unique weapons and every collectible in GTA 6.",
  alternates: { canonical: "/en/tips", languages: { "pt-BR": "/dicas", en: "/en/tips" } },
  openGraph: { locale: "en_US" },
};

export default function TipsEn() {
  return (
    <PaginaEn pt="/dicas">
      <JsonLd dados={[trilha([["Rota Leonida", "/en"], ["Guides"]]), listaDeItens("GTA 6 guides", DICAS.map((d) => ({ nome: d.titulo.en, url: urlDica(d, "en") })))]} />
      <span className="rotulo-placa">Guides</span>
      <h1>GTA 6 guides</h1>
      <p>Answers to the most common questions, with numbers taken from the map and ready-made routes to follow.</p>
      <ListaDicas idioma="en" />
    </PaginaEn>
  );
}
