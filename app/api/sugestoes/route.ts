import { criarSugestao, sugestoesAprovadas, sugestoesDisponiveis } from "@/lib/servidor/sugestoes";

/** POST /api/sugestoes — qualquer pessoa sugere um local novo ou aponta um erro (com limite por IP) */
export async function POST(req: Request) {
  if (!sugestoesDisponiveis()) return Response.json({ erro: "indisponivel" }, { status: 503 });
  return criarSugestao(req);
}

/** GET /api/sugestoes — locais novos já aprovados pela moderação */
export async function GET() {
  if (!sugestoesDisponiveis()) return Response.json({ locais: [] });
  try {
    const locais = await sugestoesAprovadas();
    return Response.json({ locais }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600" } });
  } catch (e) {
    console.error("sugestoes aprovadas", e);
    return Response.json({ locais: [] });
  }
}
