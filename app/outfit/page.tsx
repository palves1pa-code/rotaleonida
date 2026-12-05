import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { OutfitApp } from "@/components/roupas/OutfitApp";
import { LooksFilme } from "@/components/roupas/LooksFilme";
import { GRUPOS } from "@/lib/roupas";

export const metadata: Metadata = {
  title: "Montar outfit no GTA 6: quanto custa e onde comprar cada peça",
  description:
    "Monte o visual do Jason ou da Lucia no GTA 6: escolha roupas, calçados, acessórios, cortes e tatuagens, veja o preço total, as lojas a visitar e trace a rota no mapa de Leonida.",
  alternates: { canonical: "/outfit" },
};

export default function PaginaOutfit() {
  return (
    <Pagina>
      <h1>Montar outfit</h1>
      <p>
        Escolha as peças do Jason ou da Lucia. A gente soma quanto custa, mostra o menor número de lojas onde comprar tudo e
        traça a rota no mapa. Seu outfit fica salvo neste aparelho e pode ser compartilhado por link.
      </p>
      <LooksFilme naPaginaOutfit />
      <OutfitApp grupos={GRUPOS.map(({ tag, slug, nome }) => ({ tag, slug, nome }))} />
      <p className="fonte-dados">
        Peças, fotos, preços e lojas:{" "}
        <a href="https://gtafits.com/pt-br/items" target="_blank" rel="noopener noreferrer">
          GTAFits
        </a>{" "}
        (uso autorizado). A rota é em linha reta entre as lojas. Veja também o <Link href="/roupas">catálogo de roupas</Link>.
      </p>
    </Pagina>
  );
}
