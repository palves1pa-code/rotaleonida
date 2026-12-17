import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { FlagraApp } from "@/components/flagra/FlagraApp";

export const metadata: Metadata = {
  title: "Flagra: a rede de prints do GTA 6",
  description: "Poste prints do GTA 6, siga outros jogadores, curta e comente. A rede de fotos de Leonida feita por fãs, na Rota Leonida.",
  alternates: { canonical: "/flagra" },
};

export default function PaginaFlagra() {
  return (
    <Pagina>
      <h1 className="sr-only">Flagra: a rede de prints do GTA 6</h1>
      <FlagraApp />
    </Pagina>
  );
}
