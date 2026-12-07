// Barra fixa nas páginas de conteúdo (guias, coleções, itens): leva para o mapa interativo.
import Link from "next/link";
import { Map as IconeMapa } from "lucide-react";
import { PONTOS } from "@/lib/dados";
import { formatarNumero } from "@/lib/texto";

export function BarraMapa({ en = false }: { en?: boolean }) {
  const n = formatarNumero(PONTOS.length);
  return (
    <div className="barra-mapa">
      <span className="barra-mapa__texto">
        <b>{en ? "Interactive map" : "Mapa interativo"}</b>
        <small>{en ? `${n} locations, routes and checklists` : `${n} locais, rotas e checklists`}</small>
      </span>
      <Link href={en ? "/?lang=en" : "/"} className="btn btn-principal barra-mapa__btn" prefetch={false}>
        <IconeMapa size={18} aria-hidden /> {en ? "Open the map" : "Abrir o mapa"}
      </Link>
    </div>
  );
}
