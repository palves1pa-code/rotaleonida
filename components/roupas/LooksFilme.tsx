// Looks prontos (de filme e por ocasião): um toque carrega as peças no montador de outfit, com preço, lojas e rota.
import dados from "@/data/looks-filme.json";
import { pecaPorSlug } from "@/lib/roupas";
import { LooksLista, type LookCartao } from "./LooksLista";

type Look = { id: string; nome: string; quem: "J" | "L"; tipo: string; inspirado: string; emoji: string; descricao: string; pecas: string[] };

export function LooksFilme({ naPaginaOutfit = false }: { naPaginaOutfit?: boolean }) {
  const looks: LookCartao[] = (dados.looks as Look[]).map((l) => {
    const pecas = l.pecas.map(pecaPorSlug).filter((p) => p !== null);
    return {
      id: l.id,
      nome: l.nome,
      quem: l.quem,
      filme: l.tipo === "filme",
      inspirado: l.inspirado,
      emoji: l.emoji,
      descricao: l.descricao,
      slugs: pecas.map((p) => p.slug),
      fotos: pecas.filter((p) => p.foto).slice(0, 4).map((p) => p.foto!),
      total: pecas.reduce((s, p) => s + (p.preco ?? 0), 0),
    };
  });
  return (
    <section className="looks-filme" aria-labelledby="looks-filme-titulo">
      <div className="looks-filme__topo">
        <h2 id="looks-filme-titulo">Looks prontos</h2>
        <p>Do Jason e da Lucia, de filme ou por ocasião, montados com peças do jogo, o mais parecido possível. Toque para carregar e traçar a rota das lojas.</p>
      </div>
      <LooksLista looks={looks} naPaginaOutfit={naPaginaOutfit} />
    </section>
  );
}
