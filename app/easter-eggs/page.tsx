import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import dados from "@/data/easter-eggs.json";

type Egg = {
  id: string;
  titulo: string;
  descricao: string;
  onde: string | null;
  referencia: string | null;
  spoiler: boolean;
};
const eggs = dados.easterEggs as Egg[];

export const metadata: Metadata = {
  title: "Easter eggs e segredos do GTA 6",
  description: "Os easter eggs e segredos confirmados do GTA 6, em português: onde ficam e a que fazem referência.",
  alternates: { canonical: "/easter-eggs" },
};

export default function EasterEggs() {
  return (
    <Pagina>
      <span className="rotulo-placa">Segredos</span>
      <h1>Easter eggs e segredos</h1>
      <p>
        Só entram aqui os segredos confirmados pelas nossas fontes. Conforme a comunidade descobrir e documentar novos, a
        lista cresce.
      </p>
      {eggs.map((e) => (
        <section key={e.id} className="easter-egg">
          <h2>{e.titulo}</h2>
          <p>{e.descricao}</p>
          {e.onde && (
            <p>
              <b>Onde:</b> {e.onde}
            </p>
          )}
          {e.referencia && (
            <p className="dica">
              <b>Referência:</b> {e.referencia}
            </p>
          )}
        </section>
      ))}
      <p className="fonte-dados">
        Fonte: <a href={dados._fonte.url} target="_blank" rel="noopener noreferrer">{dados._fonte.nome}</a> ({dados._fonte.licenca}),
        traduzido pela Rota Leonida.
      </p>
      <p>
        <Link prefetch={false} href="/conquistas">Conquistas e troféus →</Link>
      </p>
    </Pagina>
  );
}
