import type { Metadata } from "next";
import Link from "next/link";
import { Comparativo } from "@/components/Comparativo";
import { Pagina } from "@/components/Pagina";
import { cidadesReais, ordenarParaVitrine, pontosComLugarReal } from "@/lib/dados";
import { formatarNumero } from "@/lib/texto";

export const metadata: Metadata = {
  title: "Prédios reais da Flórida no GTA 6",
  description:
    "Os lugares reais de Miami, Miami Beach, Florida Keys e outras cidades da Flórida que inspiraram os prédios de Leonida no GTA 6, com fotos do jogo e da vida real lado a lado.",
  alternates: { canonical: "/inspirado-em" },
};

export default function InspiradoEm() {
  const todos = pontosComLugarReal();
  const cidades = cidadesReais();
  const destaques = ordenarParaVitrine(todos.filter((p) => p.temPagina && p.lugarReal?.nome)).slice(0, 12);
  return (
    <Pagina>
      <span className="rotulo-placa">Leonida × Flórida</span>
      <h1>Prédios reais da Flórida no GTA 6</h1>
      <p>
        Leonida é a versão do jogo para a Flórida. A comunidade de mapeamento já identificou{" "}
        <strong>{formatarNumero(todos.length)}</strong> prédios e lugares do jogo inspirados em construções reais. Veja
        cada um lado a lado com o original.
      </p>

      <h2>Por cidade da Flórida</h2>
      <ul className="grade-cats">
        {cidades.map((c) => (
          <li key={c.slug}>
            <Link prefetch={false} href={`/inspirado-em/${c.slug}`}>
              <span>
                {c.nome}
                <small>{formatarNumero(c.pontos.length)} lugares no jogo</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2>Destaques</h2>
      <ul className="lista-comparativos">
        {destaques.map((p) => (
          <li key={p.id}>
            <Comparativo ponto={p} />
            <p>
              <Link prefetch={false} href={`/local/${p.slug}`}>
                <b>{p.nome}</b>
              </Link>{" "}
              é inspirado em <b>{p.lugarReal!.nome}</b>
              {p.lugarReal!.endereco ? `, ${p.lugarReal!.endereco}` : ""}.
            </p>
          </li>
        ))}
      </ul>
      <p className="dica">Fotos e identificações: GTA VI Mapping Community / gtadb.org (CC BY 4.0).</p>
    </Pagina>
  );
}
