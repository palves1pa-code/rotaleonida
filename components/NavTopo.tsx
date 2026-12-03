"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { href: "/roupas", nome: "Roupas" },
  { href: "/outfit", nome: "Outfit" },
  { href: "/arsenal", nome: "Arsenal" },
  { href: "/armeiro", nome: "Armeiro", novo: true },
  { href: "/oficina", nome: "Oficina", novo: true },
  { href: "/conquistas", nome: "Conquistas" },
  { href: "/inspirado-em", nome: "Jogo × Real" },
  { href: "/regioes", nome: "Regiões" },
  { href: "/categorias", nome: "Categorias" },
  { href: "/perguntas-frequentes", nome: "Dúvidas" },
  { href: "/sobre", nome: "Sobre" },
];
// Páginas filhas que acendem o item do menu
const PAI: Record<string, string> = { "/regiao": "/regioes", "/categoria": "/categorias", "/local": "/categorias" };

/** Menu das páginas internas: abas da identidade v2, com a página atual em destaque */
export function NavTopo() {
  const rota = usePathname() ?? "";
  const base = "/" + (rota.split("/")[1] ?? "");
  const ativo = PAI[base] ?? base;
  return (
    <nav className="nav-topo" aria-label="Seções do site">
      {ITENS.map((i) => (
        <Link key={i.href} href={i.href} className="nav-topo__item" aria-current={ativo === i.href ? "page" : undefined}>
          {i.nome}
          {"novo" in i && <small className="nav-topo__breve">em breve</small>}
        </Link>
      ))}
    </nav>
  );
}
