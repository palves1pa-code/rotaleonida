import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Camera, Shirt, Sparkles } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { Estudio } from "@/components/estudio/Estudio";
import dadosLooks from "@/data/looks-filme.json";
import { OutfitApp } from "@/components/roupas/OutfitApp";
import { LooksFilme } from "@/components/roupas/LooksFilme";
import { LooksGalera } from "@/components/galera/LooksGalera";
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
      <Estudio
        pagina="outfit"
        abas={[
          { id: "montar", rotulo: "Montar outfit", desc: "Escolha as peças e veja o preço e as lojas", icone: <Shirt size={20} /> },
          { id: "looks", rotulo: "Looks prontos", desc: "De filme e por ocasião: um toque e está montado", icone: <Sparkles size={20} />, conta: String(dadosLooks.looks.length) },
          { id: "galera", rotulo: "Looks da galera", desc: "Prints dos jogadores com as peças marcadas", icone: <Camera size={20} /> },
          { id: "catalogo", rotulo: "Catálogo de roupas", desc: "Todas as peças por tipo, com foto e preço", icone: <BookOpen size={20} />, href: "/roupas" },
        ]}
        paineis={{
          montar: <OutfitApp grupos={GRUPOS.map(({ tag, slug, nome }) => ({ tag, slug, nome }))} />,
          looks: <LooksFilme naPaginaOutfit />,
          galera: <LooksGalera />,
        }}
      />
      <p className="fonte-dados">
        Peças, fotos, preços e lojas:{" "}
        <a href="https://gtafits.com/pt-br/items" target="_blank" rel="noopener noreferrer">
          GTAFits
        </a>{" "}
        (uso autorizado). A rota é em linha reta entre as lojas. Veja também o <Link prefetch={false} href="/roupas">catálogo de roupas</Link>.
      </p>
    </Pagina>
  );
}
