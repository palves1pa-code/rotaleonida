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
          <Link className="btn btn-principal" href={rota}>
            <Route size={18} aria-hidden /> Traçar rota pelos {todos.length} carros
          </Link>
        </p>
      </div>
      <ul className="looks-filme__lista">
        {CARROS_FILME.map((c) => (
          <li key={c.id} className="look-card">
            {fotosDoItem(c.pontos[0])[0] ? (
              <img className="look-card__foto" src={fotosDoItem(c.pontos[0])[0]} alt={c.pontos[0].nome ?? c.lembra.pt} width={800} height={450} loading="lazy" decoding="async" />
            ) : (
              <span className="look-card__emoji" aria-hidden>
                {EMOJI.get(c.id)}
              </span>
            )}
            <small className="look-card__filme">
              {EMOJI.get(c.id)} {c.grupo === "filme" ? "Lembra" : "Versão do jogo de"}
            </small>
            <b className="look-card__nome">{c.lembra.pt}</b>
            <span className="look-card__desc">
              {c.pontos.map((p, i) => (
                <span key={p.slug}>
                  {i > 0 && " · "}
                  <Link href={urlItem(p)}>{p.nome}</Link>{" "}
                  <small>({[...new Set([p.bairro, p.regiao].filter(Boolean))].join(", ") || "Leonida"})</small>
                </span>
              ))}
            </span>
            <Link className="btn look-card__btn" href={c.pontos.length > 1 ? `/?rota=${c.pontos.map((p) => p.slug).join(",")}&titulo=${encodeURIComponent(c.lembra.pt)}` : `/?p=${c.pontos[0].slug}`}>
              {c.pontos.length > 1 ? "Rota no mapa" : "Ver no mapa"}
            </Link>
          </li>
        ))}
      </ul>
      <p className="fonte-dados">
        Lista completa e perguntas: <Link href="/dicas/carros-de-filme-gta-6">carros de filme no GTA 6</Link>.
      </p>
    </section>
  );
}
