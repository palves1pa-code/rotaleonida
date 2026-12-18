// Corpo de uma página de dica (PT ou EN): tabelas, links, rotas prontas e perguntas frequentes.
import Link from "next/link";
import { Route } from "lucide-react";
import { JsonLd, trilha } from "./JsonLd";
import { SITE } from "@/lib/site";
import { DICAS, urlDica, type Dica, type Idioma } from "@/lib/dicas";

export function ConteudoDica({ dica, idioma }: { dica: Dica; idioma: Idioma }) {
  const en = idioma === "en";
  const secoes = dica.secoes(idioma);
  const faq = dica.faq(idioma);
  const outras = DICAS.filter((d) => d !== dica);
  return (
    <>
      <JsonLd
        dados={[
          trilha(en ? [["Guides", "/en/tips"], [dica.titulo.en]] : [["Dicas", "/dicas"], [dica.titulo.pt]]),
          {
            "@type": "Article",
            headline: dica.titulo[idioma],
            description: dica.descricao[idioma],
            inLanguage: en ? "en" : "pt-BR",
            url: `${SITE.url}${urlDica(dica, idioma)}`,
            about: { "@type": "VideoGame", name: "Grand Theft Auto VI" },
            publisher: { "@type": "Organization", name: SITE.nome, url: SITE.url },
          },
          {
            "@type": "FAQPage",
            mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />
      <p className="migalhas">
        {en ? <Link prefetch={false} href="/en/tips">Guides</Link> : <Link prefetch={false} href="/dicas">Dicas</Link>} › {dica.titulo[idioma].split(":")[0]}
      </p>
      <h1>{dica.titulo[idioma]}</h1>
      <p>{dica.intro[idioma]}</p>
      {faq.length > 0 && (
        <section className="dica-respostas">
          <h2>{en ? "Quick answers" : "Respostas rápidas"}</h2>
          <dl className="faq-curta">
            {faq.map(([q, a]) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {secoes.map((s, n) => (
        <section key={n}>
          {s.titulo && <h2>{s.titulo}</h2>}
          {s.texto && <p>{s.texto}</p>}
          {s.rota && (
            <p>
              <Link prefetch={false} className="btn btn-principal" href={s.rota.url}>
                <Route size={16} aria-hidden /> {s.rota.titulo}
              </Link>
            </p>
          )}
          {s.linhas && s.colunas && (
            <div className="tabela-rolagem">
              <table className="tabela-dica">
                <thead>
                  <tr>
                    {s.colunas.map((c) => (
                      <th key={c} scope="col">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.linhas.map((l, k) => (
                    <tr key={k}>
                      <th scope="row">
                        {l.foto && <img className="tabela-dica__foto" src={l.foto} alt={l.nome} width={160} height={90} loading="lazy" decoding="async" />}
                        {l.url ? <Link prefetch={false} href={l.url}>{l.nome}</Link> : l.nome}
                      </th>
                      {l.celulas.map((c, j) => (
                        <td key={j} data-rotulo={s.colunas![j + 1]}>
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {s.links && (
            <ul className="lista-locais">
              {s.links.map((l) => (
                <li key={l.url}>
                  <Link prefetch={false} href={l.url}>{l.nome}</Link>
                  {l.nota && <small> · {l.nota}</small>}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <h2>{en ? "More guides" : "Mais dicas"}</h2>
      <ul className="lista-locais">
        {outras.map((d) => (
          <li key={d.slug}>
            <Link prefetch={false} href={urlDica(d, idioma)}>{d.titulo[idioma]}</Link>
          </li>
        ))}
      </ul>
      <p className="fonte-dados">
        {en
          ? "Numbers calculated from the map data (Map Genie, gtadb.org). They update when the map does."
          : "Números calculados a partir dos dados do mapa (Map Genie, gtadb.org, traduzidos pela Rota Leonida). Atualizam junto com o mapa."}
      </p>
    </>
  );
}

export function ListaDicas({ idioma }: { idioma: Idioma }) {
  return (
    <ul className="lista-dicas">
      {DICAS.map((d) => (
        <li key={d.slug}>
          <Link prefetch={false} href={urlDica(d, idioma)}>
            <b>{d.titulo[idioma]}</b>
            <small>{d.descricao[idioma]}</small>
          </Link>
        </li>
      ))}
    </ul>
  );
}
