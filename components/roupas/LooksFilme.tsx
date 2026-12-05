// Looks de filme prontos: um toque carrega as peças no montador de outfit, com preço, lojas e rota.
import dados from "@/data/looks-filme.json";
import { pecaPorSlug } from "@/lib/roupas";
import { formatarNumero } from "@/lib/texto";
import { BotaoLook } from "./BotaoLook";

type Look = { id: string; nome: string; inspirado: string; descricao: string; pecas: string[] };

export function LooksFilme({ naPaginaOutfit = false }: { naPaginaOutfit?: boolean }) {
  const looks = (dados.looks as Look[]).map((l) => {
    const pecas = l.pecas.map(pecaPorSlug).filter((p) => p !== null);
    const lojas = new Set(pecas.flatMap((p) => p.lojas.slice(0, 1).map((x) => x.nome)));
    return { ...l, pecas, total: pecas.reduce((s, p) => s + (p.preco ?? 0), 0), lojas: lojas.size };
  });
  return (
    <section className="looks-filme" aria-labelledby="looks-filme-titulo">
      <div className="looks-filme__topo">
        <h2 id="looks-filme-titulo">Looks de filme</h2>
        <p>Prontos para o Jason, montados com peças do jogo, o mais parecido possível. Toque para carregar e traçar a rota das lojas.</p>
      </div>
      <ul className="looks-filme__lista">
        {looks.map((l) => (
          <li key={l.id} className="look-card">
            <span className="look-card__fotos" aria-hidden>
              {l.pecas
                .filter((p) => p.foto)
                .slice(0, 4)
                .map((p) => (
                  <img key={p.slug} src={`/pecas/g/${p.foto}.webp`} alt="" width={56} height={56} loading="lazy" decoding="async" />
                ))}
            </span>
            <small className="look-card__filme">Inspirado em {l.inspirado}</small>
            <b className="look-card__nome">{l.nome}</b>
            <span className="look-card__desc">{l.descricao}</span>
            <span className="look-card__meta">
              <span>{l.pecas.length} peças</span>
              <span className="peca-preco">${formatarNumero(l.total)}</span>
            </span>
            <BotaoLook nome={l.nome} pecas={l.pecas.map((p) => p.slug)} naPaginaOutfit={naPaginaOutfit} />
          </li>
        ))}
      </ul>
    </section>
  );
}
