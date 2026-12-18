import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { JsonLd, listaDeItens, trilha } from "@/components/JsonLd";
import { IconeCategoria } from "@/components/IconeCategoria";
import { CATEGORIAS_GUIA, grupoDoGuia, guiaDaCategoria } from "@/lib/guias";
import { formatarNumero } from "@/lib/texto";

export const metadata: Metadata = {
  title: "Guias em checklist do GTA 6: colecionáveis e atividades",
  description: "Checklists de colecionáveis e atividades de Leonida: cartas, meteoritos, flamingos, dobrões, saltos, cofres, corridas e mais. Marque o que achou e abra no mapa.",
  alternates: { canonical: "/guias", languages: { "pt-BR": "/guias", en: "/en/guides" } },
};

export default function Guias() {
  const grupos = new Map<string, { nome: string; itens: typeof CATEGORIAS_GUIA }>();
  for (const c of CATEGORIAS_GUIA) {
    const g = grupoDoGuia(c);
    if (!grupos.has(g.id)) grupos.set(g.id, { nome: g.nome, itens: [] });
    grupos.get(g.id)!.itens.push(c);
  }
  return (
    <Pagina>
      <JsonLd
        dados={[
          trilha([["Rota Leonida", "/"], ["Guias"]]),
          listaDeItens("Guias em checklist do GTA 6", CATEGORIAS_GUIA.map((c) => ({ nome: c.nome, url: `/guia/${c.id}` }))),
        ]}
      />
      <span className="rotulo-placa">Guias</span>
      <h1>Guias em checklist</h1>
      <p>Cada guia lista onde fica cada item. Marque o que já achou (o progresso é o mesmo do mapa) e toque em “Ver no mapa” para ir direto ao ponto.</p>
      <p>
        <Link prefetch={false} className="chip" href="/codigos">
          Códigos e senhas: cofres, portas e computadores
        </Link>{" "}
        <Link prefetch={false} className="chip" href="/colecoes">
          Coleções: relógios, visuais únicos e cartas por série, com mapa e rota
        </Link>
      </p>
      {[...grupos.values()].map((g) => (
        <section key={g.nome}>
          <h2>{g.nome}</h2>
          <ul className="guias-lista">
            {g.itens.map((c) => (
              <li key={c.id}>
                <Link prefetch={false} href={`/guia/${c.id}`}>
                  <IconeCategoria id={c.id} />
                  <span>
                    <b>{c.nome}</b>
                    <small>{formatarNumero(guiaDaCategoria(c.id).total)} locais</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Pagina>
  );
}
