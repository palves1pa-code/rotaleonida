// /llms.txt: resumo do site para assistentes de IA (https://llmstxt.org). Gerado no build, sem ISR.
import { PONTOS } from "@/lib/dados";
import { DICAS, urlDica } from "@/lib/dicas";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const u = (c: string) => `${SITE.url}${c}`;
  const texto = `# Rota Leonida

> Mapa interativo de fã do GTA 6 (Grand Theft Auto VI) em português do Brasil, com versão em inglês. ${PONTOS.length.toLocaleString("pt-BR")} locais de Leonida: colecionáveis, carros raros, armas, cofres, missões, lugares reais da Flórida e rotas. Site de fã, sem ligação com a Rockstar Games.

Cada local tem página própria com onde fica, fotos e o que fazer. O progresso (marcar como achado) é salvo numa conta Google grátis.

## Principais páginas

- [Mapa interativo](${u("/")}): todos os locais, filtros por categoria e região, rotas
- [Guias por categoria](${u("/guias")}): checklists de colecionáveis e atividades
- [Coleções](${u("/colecoes")}): cartas, relógios e visuais únicos, com mapa e rota
- [Códigos de cofres e portas](${u("/codigos")}): senhas de cofres, portas e computadores
- [Platina e 100%](${u("/conquistas")}): troféus, conquistas e checklist dos 100%
- [Easter eggs](${u("/easter-eggs")}): segredos e referências
- [Perguntas frequentes](${u("/perguntas-frequentes")})

## Guias

${DICAS.map((d) => `- [${d.titulo.pt}](${u(urlDica(d, "pt"))}): ${d.descricao.pt}`).join("\n")}

## English

- [Map in English](${u("/en")})
${DICAS.map((d) => `- [${d.titulo.en}](${u(urlDica(d, "en"))})`).join("\n")}
`;
  return new Response(texto, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
