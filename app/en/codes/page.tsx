import type { Metadata } from "next";
import { PaginaEn } from "@/components/PaginaEn";
import { ConteudoCodigos, TOTAL_CODIGOS } from "@/components/codigos/ConteudoCodigos";

export const metadata: Metadata = {
  title: `All GTA 6 safe codes, door codes and passwords (${TOTAL_CODIGOS})`,
  description: "Every GTA 6 safe combination, door keypad code and computer password, with location, how to find it in the game and sources.",
  alternates: { canonical: "/en/codes", languages: { "pt-BR": "/codigos", en: "/en/codes" } },
};

export default function CodesEn() {
  return (
    <PaginaEn pt="/codigos">
      <ConteudoCodigos en />
    </PaginaEn>
  );
}
