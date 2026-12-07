import type { Metadata } from "next";
import { Pagina } from "@/components/Pagina";
import { ConteudoCodigos, TOTAL_CODIGOS } from "@/components/codigos/ConteudoCodigos";

export const metadata: Metadata = {
  title: `Códigos e senhas do GTA 6: todos os cofres, portas e computadores (${TOTAL_CODIGOS})`,
  description: "Combinações de cofres, teclados de portas e senhas de computador do GTA 6, com onde fica cada um, como achar no jogo e a fonte.",
  alternates: { canonical: "/codigos", languages: { "pt-BR": "/codigos", en: "/en/codes" } },
};

export default function Codigos() {
  return (
    <Pagina>
      <ConteudoCodigos en={false} />
    </Pagina>
  );
}
