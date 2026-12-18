// Índice das coleções (PT e EN), agrupado em relógios, visuais únicos e cartas.
import Link from "next/link";
import { JsonLd, listaDeItens, trilha } from "@/components/JsonLd";
import { COLECOES, GRUPOS_COLECOES, urlColecao, urlColecaoEn } from "@/lib/colecoes";
import { fotosDoItem } from "@/lib/itens";

export function IndiceColecoes({ en }: { en: boolean }) {
  return (
    <>
      <JsonLd
        dados={[
          trilha(en ? [["Rota Leonida", "/en"], ["Collections"]] : [["Guias", "/guias"], ["Coleções"]]),
          listaDeItens(
            en ? "GTA 6 collections" : "Coleções do GTA 6",
            COLECOES.map((c) => ({ nome: en ? c.nomeEn : c.nome, url: en ? urlColecaoEn(c) : urlColecao(c) })),
          ),
        ]}
      />
      <span className="rotulo-placa">{en ? "Collections" : "Coleções"}</span>
      <h1>{en ? "GTA 6 collections: watches, unique looks and trading cards" : "Coleções do GTA 6: relógios, visuais únicos e cartas"}</h1>
      <p>
        {en
          ? "Every collection on one page: where each item is, with photos, a map and a route through all of them."
          : "Cada coleção numa página: onde fica cada item, com foto, mapa e rota por todos."}
      </p>
      {GRUPOS_COLECOES.map((g) => (
        <section key={g.titulo}>
          <h2>{en ? g.tituloEn : g.titulo}</h2>
          <ul className="colecoes-grade">
            {g.lista.map((c) => {
              const foto = c.itens.map((p) => fotosDoItem(p)[0]).find(Boolean);
              return (
                <li key={c.slug}>
                  <Link prefetch={false} href={en ? urlColecaoEn(c) : urlColecao(c)}>
                    {foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={foto} width={800} height={450} loading="lazy" alt="" />
                    ) : (
                      <span className="colecao-item__sem-foto" aria-hidden />
                    )}
                    <b>{en ? c.nomeEn : c.nome}</b>
                    <small>{en ? `${c.itens.length} locations` : `${c.itens.length} locais`}</small>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
