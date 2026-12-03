import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { RetornoPasse } from "@/components/passe/RetornoPasse";

export const metadata: Metadata = {
  title: "Passe Leonida",
  robots: { index: false, follow: false },
};

export default function PaginaPasse() {
  return (
    <Pagina>
      <RetornoPasse />
    </Pagina>
  );
}
