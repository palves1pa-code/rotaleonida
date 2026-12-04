import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { ListaDicas } from "@/components/ConteudoDica";
import { JsonLd, listaDeItens, trilha } from "@/components/JsonLd";
import { DICAS, urlDica } from "@/lib/dicas";

export const metadata: Metadata = {
  title: "Dicas do GTA 6: dinheiro, carros raros, garagens e colecionáveis",
  description: "Respostas com números do mapa: como ganhar dinheiro, carros raros que valem mais, garagens mais baratas, armas únicas e todos os colecionáveis do GTA 6.",
  alternates: { canonical: "/dicas", languages: { "pt-BR": "/dicas", en: "/en/tips" } },
};

export default function Dicas() {
  return (
    <Pagina>
      <JsonLd dados={[trilha([["Rota Leonida", "/"], ["Dicas"]]), listaDeItens("Dicas do GTA 6", DICAS.map((d) => ({ nome: d.titulo.pt, url: urlDica(d, "pt") })))]} />
      <span className="rotulo-placa">Dicas</span>
      <h1>Dicas do GTA 6</h1>
      <p>Respostas para as dúvidas mais comuns, com os números tirados do mapa e rotas prontas para seguir.</p>
      <ListaDicas idioma="pt" />
    </Pagina>
  );
}
