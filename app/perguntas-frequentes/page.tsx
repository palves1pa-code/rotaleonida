import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import faq from "@/data/faq.json";
import ajuda from "@/data/ajuda-jogo.json";
import { AjudaJogo } from "@/components/AjudaJogo";
import { SITE } from "@/lib/site";

type Pergunta = {
  id: string;
  pergunta: string;
  resposta: string | null;
  fontes?: { nome: string; url: string }[];
  links?: { texto: string; href: string }[];
};
const temas = faq.temas as { id: string; nome: string; perguntas: Pergunta[] }[];
const respondidas = temas.flatMap((t) => t.perguntas).filter((p) => p.resposta);
type TopicoAjuda = { titulo: string; texto: string[]; dica?: string };
const topicosAjuda = (ajuda.abas as { grupos: { itens: TopicoAjuda[] }[] }[]).flatMap((a) => a.grupos.flatMap((g) => g.itens));

export const metadata: Metadata = {
  title: "Perguntas frequentes do GTA 6: dinheiro, carros, armas, polícia e missões",
  description:
    "As dúvidas mais comuns de quem está jogando GTA 6, respondidas com fonte, e o menu Ajuda do jogo resumido: relacionamento, perfil criminal, treino, Pay 'n' Spray e mais.",
  alternates: { canonical: "/perguntas-frequentes" },
};

export default function PerguntasFrequentes() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: `${SITE.url}/perguntas-frequentes`,
    mainEntity: [
      ...respondidas.map((p) => ({
        "@type": "Question",
        name: p.pergunta,
        acceptedAnswer: { "@type": "Answer", text: p.resposta },
      })),
      ...topicosAjuda.map((t) => ({
        "@type": "Question",
        name: `${t.titulo} no GTA 6: como funciona?`,
        acceptedAnswer: { "@type": "Answer", text: [...t.texto, t.dica ? `Dica: ${t.dica}` : ""].join(" ").trim() },
      })),
    ],
  };
  return (
    <Pagina>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <span className="rotulo-placa">Dúvidas da comunidade</span>
      <h1>Perguntas frequentes do GTA 6</h1>
      <p>
        As dúvidas que mais aparecem entre os jogadores, respondidas só com o que nossas fontes confirmam. Quando ainda não
        há fonte confiável, a pergunta fica marcada como <b>ainda sem resposta confirmada</b>, em vez de chute.
      </p>
      <AjudaJogo />

      <nav className="filtros" aria-label="Temas">
        {temas.map((t) => (
          <a key={t.id} className="chip chip-mini" href={`#${t.id}`}>
            {t.nome}
          </a>
        ))}
      </nav>

      {temas.map((t) => (
        <section key={t.id} id={t.id}>
          <h2>{t.nome}</h2>
          {t.perguntas.map((p) => (
            <details key={p.id} id={p.id} className="faq-item" open={!!p.resposta}>
              <summary>{p.pergunta}</summary>
              {p.resposta ? (
                <>
                  <p>{p.resposta}</p>
                  {p.links && (
                    <p className="filtros">
                      {p.links.map((l) => (
                        <Link prefetch={false} key={l.href + l.texto} className="chip chip-mini" href={l.href}>
                          {l.texto}
                        </Link>
                      ))}
                    </p>
                  )}
                  {p.fontes && (
                    <p className="fonte-dados">
                      Fonte:{" "}
                      {p.fontes.map((f, i) => (
                        <span key={f.url}>
                          {i > 0 && " · "}
                          <a href={f.url} target="_blank" rel="noopener noreferrer">
                            {f.nome}
                          </a>
                        </span>
                      ))}
                    </p>
                  )}
                </>
              ) : (
                <p className="aviso-dados">
                  Ainda sem resposta confirmada. Estamos atrás de uma fonte confiável e atualizamos aqui assim que houver.
                </p>
              )}
            </details>
          ))}
        </section>
      ))}
    </Pagina>
  );
}
