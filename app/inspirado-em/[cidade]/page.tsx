import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, trilha } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { Comparativo } from "@/components/Comparativo";
import { Pagina } from "@/components/Pagina";
import { cidadesReais, ordenarParaVitrine } from "@/lib/dados";
import { formatarNumero } from "@/lib/texto";

export const dynamicParams = false;
export const generateStaticParams = () => cidadesReais().map((c) => ({ cidade: c.slug }));

type Props = { params: Promise<{ cidade: string }> };
const achar = (slug: string) => cidadesReais().find((c) => c.slug === slug) ?? null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = achar((await params).cidade);
  if (!c) return {};
  return {
    title: `${c.nome} no GTA 6: ${formatarNumero(c.pontos.length)} lugares reais no jogo`,
    description: `Os prédios e lugares de ${c.nome}, Flórida, que aparecem em Leonida no GTA 6, com fotos do jogo e da vida real.`,
    alternates: { canonical: `/inspirado-em/${c.slug}` },
  };
}

const LIMITE_FOTOS = 40;

export default async function CidadeReal({ params }: Props) {
  const c = achar((await params).cidade);
  if (!c) notFound();
  const lista = ordenarParaVitrine(c.pontos);
  return (
    <Pagina>
      <JsonLd dados={trilha([["Prédios reais da Flórida", "/inspirado-em"], [c.nome]])} />
      <p className="migalhas">
        <Link prefetch={false} href="/inspirado-em">Prédios reais da Flórida</Link> › {c.nome}
      </p>
      <h1>{c.nome} no GTA 6</h1>
      <p>
        {formatarNumero(c.pontos.length)} lugares de Leonida foram inspirados em construções reais de {c.nome}, na
        Flórida.
      </p>
      <ul className="lista-comparativos">
        {lista.map((p, i) => {
          const titulo = p.nome ?? "Prédio sem nome no jogo";
          const destino = p.temPagina ? `/local/${p.slug}` : `/?p=${p.slug}`;
          return (
            <li key={p.id}>
              {i < LIMITE_FOTOS && <Comparativo ponto={p} />}
              <p>
                <Link prefetch={false} href={destino}>
                  <b>{titulo}</b>
                </Link>
                {p.bairro || p.regiao ? ` (${[p.bairro, p.regiao].filter(Boolean).join(", ")})` : ""}
                {": "}
                {p.lugarReal?.nome ? <b>{p.lugarReal.nome}</b> : "inspirado em"}
                {p.lugarReal?.endereco ? ` ${p.lugarReal.nome ? "· " : ""}${p.lugarReal.endereco}` : ""}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="dica">Fotos e identificações: GTA VI Mapping Community / gtadb.org (CC BY 4.0).</p>
    </Pagina>
  );
}
