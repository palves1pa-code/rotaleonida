// Bloco nas páginas de item: a coleção do item (texto, outros itens, guia e rota) ou,
// sem coleção, os próximos itens da mesma categoria na ordem do checklist.
import Link from "next/link";
import { LayoutGrid, Route } from "lucide-react";
import { colecaoDoItem, nomeItem, urlColecao, urlColecaoEn, urlRota } from "@/lib/colecoes";
import { ITENS, localDoItem, urlItem, urlItemEn } from "@/lib/itens";
import type { Ponto } from "@/lib/tipos";

export function BlocoColecao({ p, en, nomeCategoria }: { p: Ponto; en: boolean; nomeCategoria: string }) {
  const c = colecaoDoItem(p);
  const href = (o: Ponto) => (en ? urlItemEn(o) : urlItem(o));

  if (!c) {
    const lista = ITENS.filter((o) => o.categoria === p.categoria).sort((a, b) =>
      (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR", { numeric: true }),
    );
    const i = lista.findIndex((o) => o.id === p.id);
    const seguintes = [...lista.slice(i + 1), ...lista.slice(0, Math.max(0, i))].slice(0, 10);
    if (!seguintes.length) return null;
    return (
      <section className="bloco-colecao">
        <h2>{en ? `More ${nomeCategoria.toLowerCase()} in the checklist` : `Mais ${nomeCategoria.toLowerCase()} no checklist`}</h2>
        <ul className="lista-locais">
          {seguintes.map((o) => (
            <li key={o.id}>
              <Link prefetch={false} href={href(o)}>{nomeItem(o, en)}</Link> <small>· {localDoItem(o)}</small>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const outros = c.itens.filter((o) => o.id !== p.id);
  const pos = c.itens.findIndex((o) => o.id === p.id) + 1;
  return (
    <section className="bloco-colecao">
      <h2>{en ? `Part of the ${c.nomeEn} collection` : `Faz parte da coleção ${c.nome}`}</h2>
      <p>
        {en ? c.introEn : c.intro}{" "}
        {en ? `This is number ${pos} of ${c.itens.length} in the list.` : `Este é o número ${pos} de ${c.itens.length} na lista.`}
      </p>
      <div className="item-acoes">
        <Link prefetch={false} className="btn btn-principal" href={en ? urlColecaoEn(c) : urlColecao(c)}>
          <LayoutGrid size={16} aria-hidden /> {en ? `All ${c.itens.length} ${c.nomeEn}, with map` : `Todos os ${c.itens.length}, com mapa`}
        </Link>
        <Link prefetch={false} className="btn" href={urlRota(c, en)}>
          <Route size={16} aria-hidden /> {en ? "Route through all of them" : "Rota por todos"}
        </Link>
      </div>
      <h3>{en ? `Other ${c.nomeEn}` : `Outros itens da coleção`}</h3>
      <ul className="lista-locais">
        {outros.slice(0, 24).map((o) => (
          <li key={o.id}>
            <Link prefetch={false} href={href(o)}>{nomeItem(o, en)}</Link> <small>· {localDoItem(o)}</small>
          </li>
        ))}
      </ul>
      {outros.length > 24 && (
        <p>
          <Link prefetch={false} href={en ? urlColecaoEn(c) : urlColecao(c)}>
            {en ? `See all ${c.itens.length}` : `Ver os ${c.itens.length}`}
          </Link>
        </p>
      )}
    </section>
  );
}
