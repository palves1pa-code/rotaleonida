import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { GaragemIdeal } from "@/components/garagem/GaragemIdeal";
import { carrosGaragem } from "@/lib/garagem";

export const metadata: Metadata = {
  title: "Melhor carro do GTA 6 para cada uso e orçamento: garagem ideal",
  description:
    "Escolha para que quer o carro (corrida, fuga da polícia, terra, arrancada ou levar a galera) e quanto pode gastar com registro e tunagem. A Rota Leonida ordena os carros de Leonida e mostra onde achar cada um.",
  alternates: { canonical: "/garagem" },
};

export default function Garagem() {
  const carros = carrosGaragem();
  return (
    <Pagina>
      <p className="migalhas">
        <Link prefetch={false} href="/oficina">← Oficina</Link>
      </p>
      <span className="rotulo-placa">Garagem ideal</span>
      <h1>Qual carro vale a pena?</h1>
      <p>
        Diga para que você quer o carro e quanto pode gastar. A gente soma o registro com a tunagem de desempenho no máximo e
        ordena os {carros.length} carros e motos de Leonida pelo que importa naquele uso, com onde achar cada um.
      </p>
      <GaragemIdeal carros={carros} />
      <p>
        <Link prefetch={false} href="/oficina">Monte o seu na Oficina →</Link>
      </p>
      <p className="fonte-dados">
        Atributos tunados e custo da tunagem:{" "}
        <a href="https://www.gtaboss.gg/gta-6/vehicles" target="_blank" rel="noopener noreferrer">
          GTA Boss <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado). Atributos de fábrica:{" "}
        <a href="https://gtatracker.gg/vi/db" target="_blank" rel="noopener noreferrer">
          GTATracker <ExternalLink size={12} aria-hidden />
        </a>{" "}
        e{" "}
        <a href="https://www.gtabase.com/gta-6/vehicles/" target="_blank" rel="noopener noreferrer">
          GTABase <ExternalLink size={12} aria-hidden />
        </a>
        . Registro e valor de venda: GTABase e GTA Boss. Fotos: GTA Boss (uso autorizado). Onde achar:{" "}
        <a href="https://mapgenie.io/grand-theft-auto-6/maps/leonida" target="_blank" rel="noopener noreferrer">
          Map Genie <ExternalLink size={12} aria-hidden />
        </a>
        . Números ainda não conferidos por nós.
      </p>
    </Pagina>
  );
}
