import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { PainelAdmin } from "@/components/admin/PainelAdmin";

export const metadata: Metadata = {
  title: "Painel",
  robots: { index: false, follow: false },
};

export default function PaginaAdmin() {
  return (
    <Pagina>
      <PainelAdmin />
    </Pagina>
  );
}
