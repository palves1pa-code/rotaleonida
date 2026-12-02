import Link from "next/link";
import { Map } from "lucide-react";
import { AVISO_LEGAL, CREDITO_MAPA } from "@/lib/site";
import { LogoCabecalho } from "./marca/LogoCabecalho";
import { BotaoConta } from "./BotaoConta";

export function Pagina({ children }: { children: React.ReactNode }) {
  return (
    <div className="pagina">
      <header className="pagina-topo">
        <Link href="/" aria-label="Rota Leonida, ir para o mapa" className="topo-logo">
          <LogoCabecalho />
        </Link>
        <nav>
          <Link href="/perguntas-frequentes">Dúvidas</Link>
          <Link href="/conquistas">Conquistas</Link>
          <Link href="/arsenal">Arsenal</Link>
          <Link href="/roupas">Roupas</Link>
          <Link href="/outfit">Outfit</Link>
          <Link href="/inspirado-em">Jogo × Real</Link>
          <Link href="/regioes">Regiões</Link>
          <Link href="/categorias">Categorias</Link>
          <Link href="/sobre">Sobre</Link>
        </nav>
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
          <Link href="/sobre">Sobre e créditos</Link> · <Link href="/privacidade">Política de Privacidade</Link>
        </p>
        <p className="aviso-legal">{AVISO_LEGAL}</p>
      </footer>
    </div>
  );
}
