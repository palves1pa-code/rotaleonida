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
        <Link href="/" aria-label="Rota Leonida, ir para o mapa" className="topo-logo">
          <LogoCabecalho />
        </Link>
        <NavTopo />
        <BotaoTutorial />
        <BotaoConta />
      </header>
      <main className="conteudo">{children}</main>
      <footer className="rodape-site">
        <p>
          <Link href="/" className="btn btn-principal">
            <Map size={18} aria-hidden /> Abrir o mapa
          </Link>
        </p>
        <p style={{ marginTop: "var(--rl-space-5)" }}>{CREDITO_MAPA}</p>
        <p>
          <Link href="/novidades">Novidades</Link> · <Link href="/indicar">Indique e ganhe</Link> · <Link href="/sobre">Sobre e créditos</Link> · <Link href="/privacidade">Política de Privacidade</Link> · <Link href="/termos">Termos de uso</Link>
        </p>
        <p className="aviso-legal">{AVISO_LEGAL}</p>
      </footer>
      <BarraMapa />
    </div>
  );
}
