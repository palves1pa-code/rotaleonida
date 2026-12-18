// Moldura das páginas em inglês (/en/...): topo e rodapé em inglês, mapa abrindo em inglês.
import Link from "next/link";
import { BarraMapa } from "./BarraMapa";
import { Map } from "lucide-react";
import { LogoCabecalho } from "./marca/LogoCabecalho";
import { IdiomaDaPagina } from "./IdiomaDaPagina";

const NAV = [
  { href: "/en", nome: "Home" },
  { href: "/en/guides", nome: "Checklists" },
  { href: "/en/tips", nome: "Guides" },
  { href: "/en/codes", nome: "Codes" },
];

export const AVISO_EN =
  "Fan project, not affiliated with Rockstar Games or Take-Two Interactive. Grand Theft Auto and GTA are registered trademarks of Take-Two Interactive.";

export function PaginaEn({ children, pt }: { children: React.ReactNode; /** mesma página em português */ pt?: string }) {
  return (
    <div className="pagina" lang="en">
      <IdiomaDaPagina idioma="en" />
      <header className="pagina-topo">
        <span className="pagina-topo__brilho" aria-hidden />
        <Link prefetch={false} href="/?lang=en" aria-label="Rota Leonida, open the map" className="topo-logo">
          <LogoCabecalho />
        </Link>
        <nav className="nav-topo" aria-label="Site sections">
          {NAV.map((i) => (
            <Link prefetch={false} key={i.href} href={i.href} className="nav-topo__item">
              {i.nome}
            </Link>
          ))}
          {pt && (
            <Link prefetch={false} href={pt} hrefLang="pt-BR" className="nav-topo__item">
              Português
            </Link>
          )}
        </nav>
      </header>
      <main className="conteudo">{children}</main>
      <footer className="rodape-site">
        <p>
          <Link prefetch={false} href="/?lang=en" className="btn btn-principal">
            <Map size={18} aria-hidden /> Open the map
          </Link>
        </p>
        <p style={{ marginTop: "var(--rl-space-5)" }}>Map and landmarks: GTA VI Mapping Community / gtadb.org (CC BY 4.0)</p>
        <p>
          <Link prefetch={false} href="/sobre">About and credits</Link> · <Link prefetch={false} href="/privacidade">Privacy</Link> · <Link prefetch={false} href="/termos">Terms</Link>
        </p>
        <p className="aviso-legal">{AVISO_EN}</p>
      </footer>
      <BarraMapa en />
    </div>
  );
}
