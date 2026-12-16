// /plano.json: dados leves do "Teu plano de jogo" (armas à venda com preço e atributos). Gerado no build, sem ISR.
import dadosArmas from "@/data/armas.json";
import { midia } from "@/lib/site";

export const dynamic = "force-static";

type Arma = {
  id: string;
  nome: string;
  tipo: string;
  preco?: number | null;
  foto?: string | null;
  atributos?: { dano: number; precisao: number; manuseio: number; alcance: number } | null;
};

export function GET() {
  const tipos = Object.fromEntries(dadosArmas.tipos.map((t) => [t.id, t.nome]));
  const armas = (dadosArmas.armas as Arma[])
    .filter((a) => a.preco && a.atributos)
    .map((a) => {
      const at = a.atributos!;
      return {
        id: a.id,
        nome: a.nome,
        tipo: a.tipo,
        tipoNome: tipos[a.tipo] ?? a.tipo,
        preco: a.preco!,
        // soma dos quatro atributos do jogo (0 a 40), a mesma régua da página "Melhores armas"
        soma: Math.round((at.dano + at.precisao + at.manuseio + at.alcance) * 10) / 10,
        foto: a.foto ? midia(`/midia/armas/${a.id}.webp`) : null,
      };
    });
  return Response.json({ armas });
}
