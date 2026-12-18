// Página-guia de uma coleção (PT e EN): introdução, mini-mapa, rota, e um cartão por item com foto e onde fica.
import Link from "next/link";
import { Map as IconeMapa, Route } from "lucide-react";
import { JsonLd, absoluta, listaDeItens, trilha } from "@/components/JsonLd";
import { MarcarAchado } from "@/components/guia/MarcarAchado";
import { MapaColecao } from "./MapaColecao";
import { COLECOES, type Colecao, nomeItem, urlColecao, urlColecaoEn, urlRota } from "@/lib/colecoes";
import { condado, fichaDoItem, fichaEn, fotosDoItem, localDoItem, urlItem, urlItemEn } from "@/lib/itens";
import { SITE } from "@/lib/site";

export function ConteudoColecao({ c, en }: { c: Colecao; en: boolean }) {
  const nome = en ? c.nomeEn : c.nome;
  const titulo = en ? `All ${c.itens.length} ${c.nomeEn} in GTA 6: locations` : `${c.nome} do GTA 6: onde encontrar os ${c.itens.length}`;
  const hrefs = c.itens.map((p) => (en ? urlItemEn(p) : urlItem(p)));
  const pai = c.pai ? COLECOES.find((x) => x.slug === c.pai) : null;
  const filhas = COLECOES.filter((x) => x.pai === c.slug);
  const indice = en ? "/en/collections" : "/colecoes";
  const regioes = new Set(c.itens.map((p) => p.regiao).filter(Boolean));
  const condados = new Set(c.itens.map((p) => condado(p)).filter(Boolean));
  const comFoto = c.itens.filter((p) => fotosDoItem(p).length).length;

  return (
    <>
      <JsonLd
        dados={[
          trilha([[en ? "Collections" : "Coleções", indice], ...(pai ? [[en ? pai.nomeEn : pai.nome, en ? urlColecaoEn(pai) : urlColecao(pai)] as [string, string]] : []), [nome]]),
          listaDeItens(titulo, c.itens.map((p, i) => ({ nome: nomeItem(p, en), url: hrefs[i] }))),
          {
            "@type": "CollectionPage",
            name: titulo,
            description: en ? c.introEn : c.intro,
            url: `${SITE.url}${en ? urlColecaoEn(c) : urlColecao(c)}`,
            inLanguage: en ? "en" : "pt-BR",
            about: { "@type": "VideoGame", name: "Grand Theft Auto VI" },
            ...(comFoto ? { primaryImageOfPage: { "@type": "ImageObject", url: absoluta(fotosDoItem(c.itens.find((p) => fotosDoItem(p).length)!)[0]) } } : {}),
          },
        ]}
      />
      <p className="migalhas">
        <Link prefetch={false} href={indice}>{en ? "Collections" : "Coleções"}</Link> ›{" "}
        {pai && (
          <>
            <Link prefetch={false} href={en ? urlColecaoEn(pai) : urlColecao(pai)}>{en ? pai.nomeEn : pai.nome}</Link> ›{" "}
          </>
        )}
        {nome}
      </p>
      <h1>{titulo}</h1>
      <p>{en ? c.introEn : c.intro}</p>
      <p className="colecao-resumo">
        {en
          ? `${c.itens.length} locations in ${regioes.size} areas of ${condados.size} counties.${comFoto ? ` ${comFoto} with photos.` : ""}`
          : `${c.itens.length} locais em ${regioes.size} áreas de ${condados.size} condados.${comFoto ? ` ${comFoto} com foto.` : ""}`}
      </p>
      <div className="item-acoes">
        <Link prefetch={false} className="btn btn-principal" href={urlRota(c, en)}>
          <Route size={16} aria-hidden /> {en ? `Route through all ${c.itens.length}` : `Rota pelos ${c.itens.length}`}
        </Link>
      </div>

      <MapaColecao itens={c.itens} titulo={en ? `Map of the ${c.nomeEn}` : `Mapa: ${c.nome}`} hrefs={hrefs} />

      {filhas.length > 0 && (
        <p className="colecao-filhas">
          {filhas.map((f) => (
            <Link prefetch={false} key={f.slug} className="chip" href={en ? urlColecaoEn(f) : urlColecao(f)}>
              {en ? f.nomeEn : f.nome} <small>{f.itens.length}</small>
            </Link>
          ))}
        </p>
      )}

      <ol className="colecao-lista">
        {c.itens.map((p, i) => {
          const foto = fotosDoItem(p)[0];
          const onde = en ? fichaEn(p)?.onde : (fichaDoItem(p)?.onde ?? p.descricao);
          return (
            <li key={p.id} className="colecao-item">
              {foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={foto} width={800} height={450} loading={i < 2 ? "eager" : "lazy"} alt={`${nomeItem(p, en)}, GTA 6`} />
              ) : (
                <span className="colecao-item__sem-foto" aria-hidden />
              )}
              <div className="colecao-item__texto">
                <h2>
                  <span className="colecao-item__num">{i + 1}</span>
                  <Link prefetch={false} href={hrefs[i]}>{nomeItem(p, en)}</Link>
                </h2>
                <small>
                  {localDoItem(p)}
                  {condado(p) && <> · {en ? `${condado(p)} County` : `condado de ${condado(p)}`}</>}
                </small>
                {onde && <p>{onde.split("\n")[0]}</p>}
                <div className="colecao-item__acoes">
                  <Link prefetch={false} className="chip chip-mini" href={`/?p=${p.slug}${en ? "&lang=en" : ""}`}>
                    <IconeMapa size={12} aria-hidden /> {en ? "Map" : "Mapa"}
                  </Link>
                  <MarcarAchado id={p.id} textos={en ? ["Mark as found", "Found"] : undefined} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="fonte-dados">
        {en
          ? "Locations: Map Genie (authorized use), translated by Rota Leonida. Map outline: gtadb.org (CC BY 4.0)."
          : "Localizações: Map Genie (uso autorizado), traduzidas pela Rota Leonida. Contorno do mapa: gtadb.org (CC BY 4.0)."}
      </p>
      <p className="troca-idioma">
        <Link prefetch={false} href={en ? urlColecao(c) : urlColecaoEn(c)} hrefLang={en ? "pt-BR" : "en"}>
          {en ? "Ler em português" : "Read in English"}
        </Link>
      </p>
    </>
  );
}
