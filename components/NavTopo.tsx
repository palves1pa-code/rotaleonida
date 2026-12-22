"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calculator, Camera, ChevronDown, Crosshair, Crown, LayoutGrid, Shirt, Wrench } from "lucide-react";
import { passe, useBloqueado, useTemPasse } from "@/lib/passe";

/** Recursos: sempre juntos, no começo e em destaque */
const RECURSOS: { href: string; nome: string; Icone: typeof LayoutGrid; breve?: boolean }[] = [
  { href: "/progresso", nome: "Progresso", Icone: LayoutGrid },
  { href: "/outfit", nome: "Outfit", Icone: Shirt },
  { href: "/flagra", nome: "Flagra", Icone: Camera },
  { href: "/armeiro", nome: "Armeiro", Icone: Crosshair },
  { href: "/oficina", nome: "Oficina", Icone: Wrench },
  { href: "/calculadora", nome: "Calculadora", Icone: Calculator },
];
/** Menu "Guias": o que não tem aba própria nos recursos */
const GUIAS = [
  { href: "/dicas", nome: "Dicas" },
  { href: "/regioes", nome: "Regiões" },
  { href: "/inspirado-em", nome: "Jogo × Real" },
];
/** Menu "Ajuda" */
const AJUDA = [
  { href: "/codigos", nome: "Códigos" },
  { href: "/controles", nome: "Controles" },
  { href: "/perguntas-frequentes", nome: "Dúvidas" },
  { href: "/sobre", nome: "Sobre" },
];
// Páginas fora do menu (continuam no ar e no sitemap): Checklists, Categorias, Roupas, O que fazer hoje,
// Retrospectiva, Garagem ideal, Arsenal, Veículos, Armas e Tier list. Elas acendem a aba onde moram.

// Páginas filhas que acendem o item do menu
const PAI: Record<string, string> = {
  "/arsenal": "/armeiro", "/armas": "/armeiro", "/garagem": "/oficina", "/veiculos": "/oficina", "/roupas": "/outfit",
  "/colecoes": "/progresso", "/colecao": "/progresso", "/easter-eggs": "/progresso", "/guias": "/progresso", "/guia": "/progresso",
  "/onde-fica": "/progresso", "/categorias": "/progresso", "/categoria": "/progresso", "/local": "/progresso",
  "/conquistas": "/progresso", "/retrospectiva": "/progresso", "/regiao": "/regioes",
};

function Menu({ ativo, nome, itens }: { ativo: string; nome: string; itens: { href: string; nome: string }[] }) {
  const [aberto, setAberto] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const botao = useRef<HTMLButtonElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const fechar = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dentro = itens.some((g) => g.href === ativo);

  // O menu do topo rola na horizontal no celular, então a lista fica fixa na tela, logo abaixo do botão
  const abrir = () => {
    if (fechar.current) clearTimeout(fechar.current);
    const r = botao.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(r.left, window.innerWidth - 228)) });
    setAberto(true);
  };
  const sairDepois = () => {
    fechar.current = setTimeout(() => setAberto(false), 180);
  };

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!botao.current?.contains(t) && !caixa.current?.contains(t)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        botao.current?.focus();
      }
    };
    // Acompanha o botão se o menu ou a página rolar
    const rolar = () => {
      const r = botao.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.right < 0 || r.left > window.innerWidth) return setAberto(false);
      setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(r.left, window.innerWidth - 228)) });
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    window.addEventListener("resize", rolar);
    window.addEventListener("scroll", rolar, true);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", tecla);
      window.removeEventListener("resize", rolar);
      window.removeEventListener("scroll", rolar, true);
    };
  }, [aberto]);

  return (
    <div
      className="nav-guias"
      // Só o mouse abre ao passar por cima; no toque, o toque no botão abre e fecha
      onPointerEnter={(e) => e.pointerType === "mouse" && abrir()}
      onPointerLeave={(e) => e.pointerType === "mouse" && sairDepois()}
    >
      <button
        ref={botao}
        type="button"
        className="nav-topo__item nav-guias__botao"
        aria-expanded={aberto}
        aria-haspopup="true"
        aria-current={dentro ? "page" : undefined}
        onClick={() => (aberto ? setAberto(false) : abrir())}
      >
        {nome} <ChevronDown size={16} aria-hidden className="nav-guias__seta" />
      </button>
      {/* Fora do menu (portal): o menu do topo tem máscara de fade no celular, que cortaria a lista */}
      {aberto && createPortal(
        <div
          ref={caixa}
          className="nav-guias__lista"
          style={{ top: pos.top, left: pos.left }}
          onPointerEnter={(e) => e.pointerType === "mouse" && abrir()}
          onPointerLeave={(e) => e.pointerType === "mouse" && sairDepois()}
        >
          {itens.map((g) => (
            <Link prefetch={false}
              key={g.href}
              href={g.href}
              className="nav-guias__item"
              aria-current={ativo === g.href ? "page" : undefined}
              onClick={() => setAberto(false)}
            >
              {g.nome}
            </Link>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}

/** Menu das páginas internas: recursos em destaque, listagens no menu Guias */
export function NavTopo() {
  const rota = usePathname() ?? "";
  const base = "/" + (rota.split("/")[1] ?? "");
  const ativo = PAI[base] ?? base;
  const bloqueado = useBloqueado();
  const temPasse = useTemPasse();
  return (
    <nav className="nav-topo" aria-label="Seções do site">
      <div className="nav-recursos">
        {RECURSOS.map((i) => (
          <Link prefetch={false}
            key={i.href}
            href={i.href}
            className="nav-topo__item nav-recurso"
            aria-current={ativo === i.href ? "page" : undefined}
          >
            <i.Icone size={16} aria-hidden />
            {i.nome}
            {i.breve && <small className="nav-topo__breve">em breve</small>}
          </Link>
        ))}
      </div>
      <Menu ativo={ativo} nome="Guias" itens={GUIAS} />
      <Menu ativo={ativo} nome="Ajuda" itens={AJUDA} />
      {bloqueado ? (
        <button type="button" className="nav-topo__item nav-passe" onClick={() => passe.abrir("menu")}>
          <Crown size={15} aria-hidden /> Passe
        </button>
      ) : temPasse ? (
        <span className="nav-topo__item nav-passe nav-passe--ativo" title="Seu Passe Leonida está ativo">
          <Crown size={15} aria-hidden /> Passe ativo
        </span>
      ) : null}
    </nav>
  );
}
