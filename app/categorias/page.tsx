import type { Metadata } from "next";
import Link from "next/link";
import { IconeCategoria } from "@/components/IconeCategoria";
import { Pagina } from "@/components/Pagina";
import { GRUPOS } from "@/lib/categorias";
import { contagemPorCategoria } from "@/lib/dados";
import { formatarNumero } from "@/lib/texto";

export const metadata: Metadata = {
  title: "Categorias do mapa de Leonida",
  description:
    "Bancos, lojas de armas, oficinas, barbearias, restaurantes, hotéis, transporte e mais: todos os tipos de lugar mapeados em Leonida.",
  alternates: { canonical: "/categorias" },
};

export default function Categorias() {
  const contagem = contagemPorCategoria();
  return (
    <Pagina>
      <h1>Categorias de Leonida</h1>
      <p>Escolha um tipo de lugar para ver a lista completa por região ou abrir só essa categoria no mapa.</p>
      {GRUPOS.map((g) => {
        const cats = g.categorias.filter((c) => contagem[c.id] > 0);
        if (!cats.length) return null;
        return (
          <section key={g.id}>
            <h2>{g.nome}</h2>
            <ul className="grade-cats">
              {cats.map((c) => (
                <li key={c.id}>
                  <Link prefetch={false} href={`/categoria/${c.id}`}>
                    <IconeCategoria id={c.id} tamanho={20} />
                    <span>
                      {c.nome}
                      <small>{formatarNumero(contagem[c.id])} pontos</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </Pagina>
  );
}
