import { urlFoto } from "@/lib/site";
import type { Ponto } from "@/lib/tipos";

/** Fotos do jogo e da vida real lado a lado (gtadb.org, CC BY 4.0) */
export function Comparativo({ ponto: p, grande = false }: { ponto: Ponto; grande?: boolean }) {
  const jogo = p.fotos.find((f) => f.tipo === "jogo");
  const real = p.fotos.find((f) => f.tipo === "real");
  if (!jogo && !real) return null;
  const nome = p.nome ?? "Local";
  return (
    <div className={`comparativo ${grande ? "comparativo-grande" : ""}`}>
      {[jogo && { f: jogo, rotulo: "No jogo" }, real && { f: real, rotulo: "Na vida real" }]
        .filter((x): x is { f: NonNullable<typeof jogo>; rotulo: string } => !!x)
        .map(({ f, rotulo }) => (
          <figure key={f.arquivo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={urlFoto(f.arquivo)!} alt={`${nome}: ${rotulo.toLowerCase()}`} width={f.largura} height={f.altura} loading="lazy" />
            <figcaption className="rotulo-placa">{rotulo}</figcaption>
          </figure>
        ))}
    </div>
  );
}
