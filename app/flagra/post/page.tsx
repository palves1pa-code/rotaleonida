import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagina } from "@/components/Pagina";
import { PostFlagra } from "@/components/flagra/PostFlagra";

export const metadata: Metadata = {
  title: "Post no Flagra",
  description: "Um print do GTA 6 postado no Flagra, a rede de fotos da Rota Leonida.",
  robots: { index: false, follow: true },
};

export default function PaginaPostFlagra() {
  return (
    <Pagina>
      <Suspense fallback={<p className="dica">Carregando…</p>}>
        <PostFlagra />
      </Suspense>
    </Pagina>
  );
}
