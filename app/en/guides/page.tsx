import type { Metadata } from "next";
import Link from "next/link";
import { PaginaEn } from "@/components/PaginaEn";
import { IconeCategoria } from "@/components/IconeCategoria";
import { JsonLd, listaDeItens, trilha } from "@/components/JsonLd";
import { CATEGORIAS_GUIA, grupoDoGuia, guiaDaCategoria } from "@/lib/guias";
import { emIngles, nomeCategoriaEn } from "@/lib/itens";

export const metadata: Metadata = {
  title: "GTA 6 collectibles checklists: every location in Leonida",
  description:
    "GTA 6 checklists with every location: trading cards, meteorites, cocaine flamingos, gold doubloons, stunt jumps, safes, races and more. Mark what you found and open it on the interactive map.",
  alternates: { canonical: "/en/guides", languages: { "pt-BR": "/guias", en: "/en/guides" } },
  openGraph: { locale: "en_US" },
};

export default function GuidesEn() {
  const grupos = new Map<string, { nome: string; itens: typeof CATEGORIAS_GUIA }>();
  for (const c of CATEGORIAS_GUIA) {
    const g = grupoDoGuia(c);
    if (!grupos.has(g.id)) grupos.set(g.id, { nome: emIngles(g.nome) ?? g.nome, itens: [] });
    grupos.get(g.id)!.itens.push(c);
  }
  return (
    <PaginaEn pt="/guias">
      <JsonLd
        dados={[
          trilha([["Rota Leonida", "/en"], ["Checklists"]]),
          listaDeItens(
            "GTA 6 collectibles checklists",
            CATEGORIAS_GUIA.map((c) => ({ nome: nomeCategoriaEn(c.id), url: `/en/guide/${c.id}` })),
          ),
        ]}
      />
      <span className="rotulo-placa">Checklists</span>
      <h1>GTA 6 collectibles and activities checklists</h1>
      <p>
        Each checklist shows where every item is. Mark what you already found (progress is shared with the map) and tap “Show on map” to
        jump straight to it.
      </p>
      <p>
        <Link prefetch={false} className="chip" href="/en/collections">
          Collections: watches, unique looks and trading card sets, with map and route
        </Link>
      </p>
      {[...grupos.values()].map((g) => (
        <section key={g.nome}>
          <h2>{g.nome}</h2>
          <ul className="guias-lista">
            {g.itens.map((c) => (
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
        </section>
      ))}
    </PaginaEn>
  );
}
