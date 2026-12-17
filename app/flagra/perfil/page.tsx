import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagina } from "@/components/Pagina";
import { PerfilFlagra } from "@/components/flagra/PerfilFlagra";

export const metadata: Metadata = {
  title: "Perfil no Flagra",
  description: "Prints do GTA 6 postados por um jogador no Flagra, a rede de fotos da Rota Leonida.",
  robots: { index: false, follow: true },
};

export default function PaginaPerfilFlagra() {
  return (
    <Pagina>
      <Suspense fallback={<p className="dica">Carregando perfil…</p>}>
        <PerfilFlagra />
      </Suspense>
    </Pagina>
  );
}
