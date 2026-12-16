import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { Retrospectiva } from "@/components/retrospectiva/Retrospectiva";

export const metadata: Metadata = {
  title: "Retrospectiva Leonida 2026: o seu ano no GTA 6",
  description:
    "Quantos achados, até onde você foi na história, sua coleção favorita e o condado que mais explorou. Monte o cartão da sua retrospectiva e compartilhe.",
  alternates: { canonical: "/retrospectiva" },
};

export default function PaginaRetrospectiva() {
  return (
    <Pagina>
      <span className="rotulo-placa">Retrospectiva 2026</span>
      <h1>Seu ano em Leonida</h1>
      <p>
        O que você marcou no mapa e na história vira um cartão para postar no Instagram, no WhatsApp ou onde quiser.
      </p>
      <Retrospectiva />
    </Pagina>
  );
}
