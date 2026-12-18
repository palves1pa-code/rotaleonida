import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, trilha } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { Map } from "lucide-react";
import { IconeCategoria } from "@/components/IconeCategoria";
import { Pagina } from "@/components/Pagina";
import { CATEGORIAS } from "@/lib/categorias";
import { missoesDaRegiao, pontosDaRegiao, regiaoMae, regiaoPorSlug, REGIOES, subRegioes, type Regiao } from "@/lib/regioes";
import { formatarNumero } from "@/lib/texto";

export const dynamicParams = false;
export const generateStaticParams = () => REGIOES.map((r) => ({ slug: r.slug }));
type Props = { params: Promise<{ slug: string }> };

const TIPO = { condado: "Condado", cidade: "Cidade", area: "Bairro / área" } as const;
const ZOOM = { condado: 3, cidade: 4, area: 5.2 } as const;

function descricao(r: Regiao, n: number) {
  const onde =
    r.tipo === "condado"
      ? "um dos cinco condados de Leonida"
      : r.tipo === "cidade"
        ? `uma cidade do ${r.condado?.replace(/ County$/, "") ? `Condado de ${r.condado.replace(/ County$/, "")}` : "estado"}`
        : `uma área ${r.cidade ? `de ${r.cidade}` : `do Condado de ${r.condado?.replace(/ County$/, "")}`}`;
  return `${r.nome} é ${onde} no GTA 6, com ${formatarNumero(n)} lugares mapeados.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = regiaoPorSlug((await params).slug);
  if (!r) return {};
  const n = pontosDaRegiao(r).length;
  return {
    title: `${r.nome} no GTA 6: mapa, lugares e missões`,
    description: `${descricao(r, n)} Veja hotéis, lojas, serviços, prédios reais da Flórida e missões no mapa interativo.`,
    alternates: { canonical: `/regiao/${r.slug}` },
  };
}

export default async function PaginaRegiao({ params }: Props) {
  const r = regiaoPorSlug((await params).slug);
  if (!r) notFound();
  const pontos = pontosDaRegiao(r);
  const mae = regiaoMae(r);
  const subs = subRegioes(r);
  const missoes = missoesDaRegiao(r, pontos);
  const porCat = CATEGORIAS.map((c) => ({ c, n: pontos.filter((p) => p.categoria === c.id).length })).filter((x) => x.n > 0 && x.c.id !== "edificios");
  const comPagina = pontos.filter((p) => p.temPagina).sort((a, b) => a.nome!.localeCompare(b.nome!, "pt-BR"));
  const reais = pontos.filter((p) => p.lugarReal?.nome).length;
  const linkMapa = r.lngLat ? `/?centro=${r.lngLat[0].toFixed(5)},${r.lngLat[1].toFixed(5)},${ZOOM[r.tipo]}` : "/";

  return (
    <Pagina>
      <JsonLd dados={trilha([["Regiões", "/regioes"], ...(mae ? ([[mae.nome, `/regiao/${mae.slug}`]] as [string, string][]) : []), [r.nome]])} />
      <p className="migalhas">
        <Link prefetch={false} href="/regioes">Regiões</Link>
        {mae && (
          <>
            {" "}› <Link prefetch={false} href={`/regiao/${mae.slug}`}>{mae.nome}</Link>
          </>
        )}{" "}
        › {r.nome}
      </p>
      <span className="rotulo-placa">{TIPO[r.tipo]}</span>
      <h1>{r.nome}</h1>
      {r.nome !== r.original && r.tipo === "area" && <p className="titulo-original">Nome no jogo: {r.original}</p>}
      <p>{descricao(r, pontos.length)}{reais > 0 && ` ${formatarNumero(reais)} deles têm um prédio real da Flórida identificado como inspiração.`}</p>
      <p>
        <Link prefetch={false} className="btn btn-principal" href={linkMapa}>
          <Map size={18} aria-hidden /> Ver {r.nome} no mapa
        </Link>
      </p>

      {subs.length > 0 && (
        <>
          <h2>{r.tipo === "condado" ? "Cidades e áreas" : "Bairros"}</h2>
          <ul className="grade-cats">
            {subs.map((s) => (
              <li key={s.slug}>
                <Link prefetch={false} href={`/regiao/${s.slug}`}>
                  <span>
                    {s.nome}
                    <small>{TIPO[s.tipo]}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {porCat.length > 0 && (
        <>
          <h2>O que tem aqui</h2>
          <ul className="grade-cats">
            {porCat.map(({ c, n }) => (
              <li key={c.id}>
                <Link prefetch={false} href={`/categoria/${c.id}`}>
                  <IconeCategoria id={c.id} tamanho={20} />
                  <span>
                    {c.nome}
                    <small>{formatarNumero(n)} aqui</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {missoes.length > 0 && (
        <>
          <h2>Missões que passam por aqui</h2>
          <p className="dica">Só Prólogo e Capítulo I, para não dar spoiler. Veja o resto na aba História do mapa.</p>
          <ul className="lista-locais">
            {missoes.map((m) => (
              <li key={m.id}>
                <b>{m.titulo}</b>
                {m.original && m.original !== m.titulo && <small> · {m.original}</small>}
              </li>
            ))}
          </ul>
        </>
      )}

      {comPagina.length > 0 && (
        <>
          <h2>Locais</h2>
          <ul className="lista-locais">
            {comPagina.map((p) => (
              <li key={p.id}>
                <Link prefetch={false} href={`/local/${p.slug}`}>{p.nome}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="dica" style={{ marginTop: "var(--rl-space-5)" }}>
        Limites das regiões e pontos: GTA VI Mapping Community / gtadb.org (CC BY 4.0).
      </p>
    </Pagina>
  );
}
