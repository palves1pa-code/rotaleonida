import type { Metadata } from "next";
import Link from "next/link";
import { IconeCategoria } from "@/components/IconeCategoria";
import { Pagina } from "@/components/Pagina";
import { CATEGORIAS } from "@/lib/categorias";
import { contagemPorCategoria } from "@/lib/dados";
import { formatarNumero } from "@/lib/texto";

export const metadata: Metadata = {
  title: "Categorias do mapa de Leonida",
  description: "Hotéis, restaurantes, lojas, transporte, pontos turísticos e mais: todos os tipos de lugar mapeados em Leonida.",
  alternates: { canonical: "/categorias" },
};

export default function Categorias() {
  const contagem = contagemPorCategoria();
  return (
    <Pagina>
      <h1>Categorias de Leonida</h1>
      <p>Escolha um tipo de lugar para ver a lista completa por região ou abrir só essa categoria no mapa.</p>
      <ul className="grade-cats">
        {CATEGORIAS.map((c) => (
          <li key={c.id}>
            <Link href={`/categoria/${c.id}`}>
              <IconeCategoria id={c.id} tamanho={20} />
              <span>
                {c.nome}
                <small>{formatarNumero(contagem[c.id])} pontos</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Pagina>
  );
}
