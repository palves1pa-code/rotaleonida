import Link from "next/link";
import { BarraMapa } from "./BarraMapa";
import { Map } from "lucide-react";
import { AVISO_LEGAL, CREDITO_MAPA } from "@/lib/site";
import { LogoCabecalho } from "./marca/LogoCabecalho";
import { BotaoConta } from "./BotaoConta";
import { NavTopo } from "./NavTopo";
import { BotaoTutorial } from "./ajuda/BotaoTutorial";

export function Pagina({ children }: { children: React.ReactNode }) {
  return (
    <div className="pagina">
      <header className="pagina-topo">
        <span className="pagina-topo__brilho" aria-hidden />
        <Link prefetch={false} href="/" aria-label="Rota Leonida, ir para o mapa" className="topo-logo">
          <LogoCabecalho />
        </Link>
        <NavTopo />
        <BotaoTutorial />
        <BotaoConta />
      </header>
      <main className="conteudo">{children}</main>
      <footer className="rodape-site">
        <p>
          <Link prefetch={false} href="/" className="btn btn-principal">
            <Map size={18} aria-hidden /> Abrir o mapa
          </Link>
        </p>
        <p style={{ marginTop: "var(--rl-space-5)" }}>{CREDITO_MAPA}</p>
        <p>
          <Link prefetch={false} href="/novidades">Novidades</Link> · <Link prefetch={false} href="/indicar">Indique e ganhe</Link> · <Link prefetch={false} href="/sobre">Sobre e créditos</Link> · <Link prefetch={false} href="/privacidade">Política de Privacidade</Link> · <Link prefetch={false} href="/termos">Termos de uso</Link>
        </p>
        <p className="aviso-legal">{AVISO_LEGAL}</p>
      </footer>
      <BarraMapa />
    </div>
  );
}
