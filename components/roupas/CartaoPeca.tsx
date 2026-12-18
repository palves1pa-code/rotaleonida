import Link from "next/link";
import { Shirt } from "lucide-react";
import { formatarNumero } from "@/lib/texto";
import { midia } from "@/lib/site";

export interface DadosCartao {
  nome: string;
  tipo: string;
  personagem: "Jason" | "Lucia" | null;
  foto: string | null;
  preco: number | null;
  href: string;
}

/** Cartão de uma peça na grade do catálogo (funciona no servidor e no navegador) */
export function CartaoPeca({ p }: { p: DadosCartao }) {
  return (
    <Link prefetch={false} href={p.href} className="peca-card">
      {p.foto ? (
        <img className="peca-card__foto" src={midia(`/pecas/g/${p.foto}.webp`)} alt={p.nome} width={256} height={256} loading="lazy" decoding="async" />
      ) : (
        <span className="peca-card__foto peca-card__foto--vazia" aria-hidden>
          <Shirt size={32} />
        </span>
      )}
      <span className="peca-card__nome">{p.nome}</span>
      <span className="peca-card__tipo">{p.tipo}</span>
      <span className="peca-card__meta">
        {p.personagem && <span className={`selo-personagem p-${p.personagem[0]}`}>{p.personagem}</span>}
        {p.preco != null && <span className="peca-preco">${formatarNumero(p.preco)}</span>}
      </span>
    </Link>
  );
}
