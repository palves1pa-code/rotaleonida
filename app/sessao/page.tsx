import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { PlanejadorSessao } from "@/components/sessao/PlanejadorSessao";

export const metadata: Metadata = {
  title: "O que fazer no GTA 6 hoje: planejador de sessão",
  description:
    "Diga quanto tempo você tem e o que quer fazer: a Rota Leonida monta a sessão com as próximas missões (sem spoiler), o que você não pode perder antes delas e os itens que faltam no caminho.",
  alternates: { canonical: "/sessao" },
};

export default function Sessao() {
  return (
    <Pagina>
      <span className="rotulo-placa">Planejador</span>
      <h1>O que eu faço hoje?</h1>
      <p>
        Diga quanto tempo tem e o que quer fazer. A gente monta a sessão: as próximas missões da história (sem spoiler), o que
        se perde de vez antes delas e os itens que faltam perto de onde a história te leva, já em rota no mapa.
      </p>
      <PlanejadorSessao />
      <p>
        <Link prefetch={false} href="/">A Meta de hoje e o Plano de jogo também ficam no painel do mapa →</Link>
      </p>
      <p>
        <Link prefetch={false} href="/conquistas">Checklist dos 100% com rota por condado →</Link>
      </p>
    </Pagina>
  );
}
