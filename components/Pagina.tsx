import Link from "next/link";
import { Map } from "lucide-react";
import { AVISO_FA, CREDITO_MAPA } from "@/lib/site";
import { Logo } from "./marca/Logo";

export function Pagina({ children }: { children: React.ReactNode }) {
  return (
    <div className="pagina">
      <header className="pagina-topo">
        <Link href="/" aria-label="Rota Leonida, ir para o mapa" style={{ textDecoration: "none" }}>
          <Logo compacto />
        </Link>
        <nav>
          <Link href="/categorias">Categorias</Link>
          <Link href="/sobre">Sobre</Link>
        </nav>
      </header>
      <main className="conteudo">{children}</main>
      <footer className="rodape-site">
        <p>
          <Link href="/" className="btn-mapa">
            <Map size={16} aria-hidden /> Abrir o mapa
          </Link>
        </p>
        <p style={{ marginTop: 16 }}>{CREDITO_MAPA}</p>
        <p>{AVISO_FA}</p>
      </footer>
    </div>
  );
}
