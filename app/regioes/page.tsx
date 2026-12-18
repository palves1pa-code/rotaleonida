import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { pontosDaRegiao, REGIOES, subRegioes } from "@/lib/regioes";
import { formatarNumero } from "@/lib/texto";

export const metadata: Metadata = {
  title: "Regiões de Leonida: condados, cidades e bairros",
  description: "Os cinco condados de Leonida, suas cidades e bairros no GTA 6, com o que há em cada um.",
  alternates: { canonical: "/regioes" },
};

export default function Regioes() {
  const condados = REGIOES.filter((r) => r.tipo === "condado");
  return (
    <Pagina>
      <h1>Regiões de Leonida</h1>
      <p>Leonida tem cinco condados. Escolha uma região para ver o que existe lá.</p>
      {condados.map((c) => (
        <section key={c.slug}>
          <h2>
            <Link prefetch={false} href={`/regiao/${c.slug}`}>{c.nome}</Link> · {formatarNumero(pontosDaRegiao(c).length)} lugares
          </h2>
          <ul className="grade-cats">
            {subRegioes(c).map((s) => (
              <li key={s.slug}>
                <Link prefetch={false} href={`/regiao/${s.slug}`}>
                  <span>
                    {s.nome}
                    <small>
                      {s.tipo === "cidade" ? "Cidade" : "Área"} · {formatarNumero(pontosDaRegiao(s).length)} lugares
                    </small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Pagina>
  );
}
