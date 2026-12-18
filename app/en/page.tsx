import type { Metadata } from "next";
import Link from "next/link";
import { Map } from "lucide-react";
import { PaginaEn } from "@/components/PaginaEn";
import { IconeCategoria } from "@/components/IconeCategoria";
import { JsonLd } from "@/components/JsonLd";
import { CATEGORIAS_GUIA, guiaDaCategoria } from "@/lib/guias";
import { ITENS, nomeCategoriaEn } from "@/lib/itens";
import { PONTOS } from "@/lib/dados";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "GTA 6 Interactive Map of Leonida: collectibles, rare cars and locations · Rota Leonida" },
  description: `Free GTA 6 interactive map with ${PONTOS.length.toLocaleString("en-US")} locations in Leonida: trading cards, meteorites, cocaine flamingos, rare cars, safes, stunt jumps and more. Track what you found.`,
  alternates: { canonical: "/en", languages: { "pt-BR": "/", en: "/en" } },
  openGraph: { locale: "en_US", title: "GTA 6 Interactive Map of Leonida" },
};

export default function HomeEn() {
  const destaque = CATEGORIAS_GUIA.slice().sort((a, b) => guiaDaCategoria(b.id).total - guiaDaCategoria(a.id).total);
  return (
    <PaginaEn pt="/">
      <JsonLd
        dados={{
          "@type": "WebSite",
          name: SITE.nome,
          url: `${SITE.url}/en`,
          inLanguage: "en",
          description: "GTA 6 interactive map of Leonida with collectibles, activities and rare vehicles.",
        }}
      />
      <span className="rotulo-placa">GTA 6 map</span>
      <h1>GTA 6 interactive map of Leonida</h1>
      <p>
        Every collectible, activity and rare vehicle in Leonida on one free map: {PONTOS.length.toLocaleString("en-US")} locations, with{" "}
        {ITENS.length.toLocaleString("en-US")} detailed spots with photos and directions. Mark what you found and your progress is saved on
        your device (or in the cloud, if you sign in).
      </p>
      <p>
        <Link prefetch={false} className="btn btn-principal" href="/?lang=en">
          <Map size={16} aria-hidden /> Open the map
        </Link>
      </p>
      <h2>Checklists</h2>
      <ul className="guias-lista">
        {destaque.map((c) => (
          <li key={c.id}>
            <Link prefetch={false} href={`/en/guide/${c.id}`}>
              <IconeCategoria id={c.id} />
              <span>
                <b>{nomeCategoriaEn(c.id)}</b>
                <small>{guiaDaCategoria(c.id).total.toLocaleString("en-US")} locations</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PaginaEn>
  );
}
