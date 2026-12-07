// Mini-mapa em SVG (renderizado no servidor): contorno das regiões de Leonida (gtadb.org, CC BY 4.0)
// e um pino numerado por item, na mesma ordem da lista.
import regioes from "@/data/fontes/gtadb-regions.json";
import type { Ponto } from "@/lib/tipos";

type Regiao = { id: string; county: string | null; points: [number, number][] };
const REGIOES = (regioes as unknown as Regiao[]).filter((r) => r.county && r.points?.length > 2); // sem oceano e estreitos

const xs = REGIOES.flatMap((r) => r.points.map((p) => p[0]));
const ys = REGIOES.flatMap((r) => r.points.map((p) => p[1]));
const MIN_X = Math.min(...xs);
const MAX_X = Math.max(...xs);
const MIN_Y = Math.min(...ys);
const MAX_Y = Math.max(...ys);
const M = 150;
const L = MAX_X - MIN_X + M * 2;
const A = MAX_Y - MIN_Y + M * 2;
// eixo y do jogo aponta para cima; no SVG, para baixo
const px = (x: number) => x - MIN_X + M;
const py = (y: number) => MAX_Y - y + M;
const CAMINHOS = REGIOES.map((r) => "M" + r.points.map(([x, y]) => `${Math.round(px(x))} ${Math.round(py(y))}`).join("L") + "Z").join("");

export function MapaColecao({ itens, titulo, hrefs }: { itens: Ponto[]; titulo: string; hrefs: string[] }) {
  const raio = Math.max(L, A) / (itens.length > 40 ? 90 : 62);
  return (
    <figure className="mapa-colecao">
      <svg viewBox={`0 0 ${Math.round(L)} ${Math.round(A)}`} role="img" aria-label={titulo}>
        <rect width={L} height={A} className="mapa-colecao__mar" />
        <path d={CAMINHOS} className="mapa-colecao__terra" />
        {itens.map((p, i) => (
          <a key={p.id} href={hrefs[i]}>
            <title>{`${i + 1}. ${p.nome ?? ""}`}</title>
            <circle cx={px(p.coords.x)} cy={py(p.coords.y)} r={raio} className="mapa-colecao__pino" />
            {itens.length <= 40 && (
              <text x={px(p.coords.x)} y={py(p.coords.y)} fontSize={raio * 1.15} className="mapa-colecao__num" dy="0.36em">
                {i + 1}
              </text>
            )}
          </a>
        ))}
      </svg>
    </figure>
  );
}
