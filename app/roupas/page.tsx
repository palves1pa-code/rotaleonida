import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { LooksFilme } from "@/components/roupas/LooksFilme";
import { CatalogoRoupas } from "@/components/roupas/CatalogoRoupas";
import { GRUPOS, PECAS, pecasDoGrupo } from "@/lib/roupas";
import { formatarNumero } from "@/lib/texto";
import { midia } from "@/lib/site";

const total = formatarNumero(PECAS.length);

export const metadata: Metadata = {
  title: "Roupas do GTA 6: todas as peças, tatuagens e cortes com preço e loja",
  description: `Catálogo com as ${total} roupas, calçados, acessórios, tatuagens e cortes de cabelo do GTA 6, com foto, preço e em qual loja de Leonida comprar. Para Jason e Lucia.`,
  alternates: { canonical: "/roupas" },
};

export default function PaginaRoupas() {
  const grupos = GRUPOS.map((g) => ({ g, pecas: pecasDoGrupo(g) })).filter((x) => x.pecas.length);
  return (
    <Pagina>
      <h1>Roupas do GTA 6</h1>
      <p>
        Todas as {total} peças de roupa, calçados, acessórios, tatuagens e cortes de cabelo de Leonida, com foto, preço e a
        loja onde comprar. Marque o que você já tem: fica salvo junto com o seu progresso no mapa.
      </p>

      <nav className="grade-grupos" aria-label="Categorias de roupas">
        {grupos.map(({ g, pecas }) => (
          <Link prefetch={false} key={g.slug} href={`/roupas/${g.slug}`} className="grupo-card">
            <span className="grupo-card__fotos" aria-hidden>
              {pecas
                .filter((p) => p.foto)
                .slice(0, 3)
                .map((p) => (
                  <img key={p.slug} src={midia(`/pecas/g/${p.foto}.webp`)} alt="" width={48} height={48} loading="lazy" />
                ))}
            </span>
            <b>{g.nome}</b>
            <small>{formatarNumero(pecas.length)} itens</small>
          </Link>
        ))}
      </nav>

      <LooksFilme />

      <p>
        <Link prefetch={false} href="/outfit" className="btn btn-principal">
          Montar um outfit: preço total, lojas e rota
        </Link>
      </p>

      <h2>Buscar no catálogo</h2>
      <CatalogoRoupas grupos={GRUPOS.map(({ tag, slug, nome }) => ({ tag, slug, nome }))} />

      <p className="fonte-dados">
        Peças, fotos, preços e lojas:{" "}
        <a href="https://gtafits.com/pt-br/items" target="_blank" rel="noopener noreferrer">
          GTAFits <ExternalLink size={12} aria-hidden />
        </a>{" "}
        (uso autorizado). Quer ver onde fica cada loja? <Link prefetch={false} href="/?categoria=roupas">Lojas de roupa no mapa</Link>.
      </p>
    </Pagina>
  );
}
