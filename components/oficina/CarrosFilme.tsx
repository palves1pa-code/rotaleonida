// Carros de filme na Oficina: os carros do mapa que lembram clássicos do cinema e supercarros reais, com rota.
import Link from "next/link";
import { Route } from "lucide-react";
import { CARROS_FILME } from "@/lib/dicas";
import { fotosDoItem, urlItem } from "@/lib/itens";
import dados from "@/data/carros-filme.json";

const EMOJI = new Map(dados.map((c) => [c.id, c.emoji]));

export function CarrosFilme() {
  const todos = CARROS_FILME.flatMap((c) => c.pontos);
  const rota = `/?rota=${todos.map((p) => p.slug).join(",")}&titulo=${encodeURIComponent("Carros de filme")}`;
  return (
    <section className="looks-filme" aria-labelledby="carros-filme-titulo">
      <div className="looks-filme__topo">
        <h2 id="carros-filme-titulo">Carros de filme</h2>
        <p>
          Carros de Leonida que lembram clássicos do cinema e da TV, e supercarros reais recriados no jogo. A semelhança é a nossa
          leitura de fã: no jogo os nomes são outros.
        </p>
        <p>
          <Link prefetch={false} className="btn btn-principal" href={rota}>
            <Route size={18} aria-hidden /> Traçar rota pelos {todos.length} carros
          </Link>
        </p>
      </div>
      <ul className="looks-filme__lista">
        {CARROS_FILME.flatMap((c) =>
          c.pontos.map((p, n) => {
            const foto = fotosDoItem(p)[0];
            return (
              <li key={p.slug} className="look-card">
                {foto ? (
                  <img className="look-card__foto" src={foto} alt={p.nome ?? c.lembra.pt} width={800} height={450} loading="lazy" decoding="async" />
                ) : (
                  <span className="look-card__emoji" aria-hidden>
                    {EMOJI.get(c.id)}
                  </span>
                )}
                <small className="look-card__filme">
                  {EMOJI.get(c.id)} {c.grupo === "filme" ? "Lembra" : "Versão do jogo de"}
                </small>
                <b className="look-card__nome">
                  {c.lembra.pt}
                  {c.pontos.length > 1 && ` · ${n + 1} de ${c.pontos.length}`}
                </b>
                <span className="look-card__desc">
                  <Link prefetch={false} href={urlItem(p)}>{p.nome}</Link>{" "}
                  <small>({[...new Set([p.bairro, p.regiao].filter(Boolean))].join(", ") || "Leonida"})</small>
                </span>
                <Link prefetch={false} className="btn look-card__btn" href={`/?p=${p.slug}`}>
                  Ver no mapa
                </Link>
              </li>
            );
          }),
        )}
      </ul>
    </section>
  );
}
