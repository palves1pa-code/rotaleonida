// Página de códigos (PT e EN): cofres, portas, teclados e computadores, com fonte de cada código.
import Link from "next/link";
import { Shuffle } from "lucide-react";
import dados from "@/data/codigos.json";
import { JsonLd, trilha } from "@/components/JsonLd";
import { ListaCodigos, type Codigo } from "./ListaCodigos";

const D = dados as unknown as {
  fontes: Record<string, { nome: string; url: string }>;
  codigos: Codigo[];
  aleatorios: { alvo: string; alvoEn: string; como: string; comoEn: string; fontes: string[] }[];
};
export const TOTAL_CODIGOS = D.codigos.length;

export function ConteudoCodigos({ en }: { en: boolean }) {
  const titulo = en
    ? `All GTA 6 safe codes, door codes and passwords (${TOTAL_CODIGOS})`
    : `Códigos e senhas do GTA 6: cofres, portas e computadores (${TOTAL_CODIGOS})`;
  const faq: [string, string][] = en
    ? [
        ["Are GTA 6 safe codes the same for everyone?", "Codes from missions, gang hideouts and secrets are fixed. Store, bank and pawn shop safes in free roam change with every robbery."],
        ["What is the laptop password in Boobie's apartment?", "MuffinsQueen15. It leads to the garage code 92665 and Vanessa's pink Pfister Growler."],
        ["How do I get a store safe code?", "Aim at an employee and ask for the safe code, look for notes in the back room using Focus, or blow the safe."],
      ]
    : [
        ["Os códigos de cofre do GTA 6 são iguais para todo mundo?", "Os das missões, esconderijos de gangues e segredos são fixos. Os cofres de lojas, bancos e penhores no roubo livre mudam a cada roubo."],
        ["Qual a senha do laptop do apartamento do Boobie?", "MuffinsQueen15. Ela leva ao código da garagem 92665 e ao Pfister Growler rosa da Vanessa."],
        ["Como pegar o código do cofre de uma loja?", "Aponte a arma para um funcionário e peça o código, procure bilhetes nos fundos com o Foco ou exploda o cofre."],
      ];
  return (
    <>
      <JsonLd
        dados={[
          trilha([[en ? "Guides" : "Dicas", en ? "/en/tips" : "/dicas"], [en ? "Codes" : "Códigos"]]),
          { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        ]}
      />
      <p className="migalhas">
        <Link prefetch={false} href={en ? "/en/tips" : "/dicas"}>{en ? "Guides" : "Dicas"}</Link> › {en ? "Codes" : "Códigos"}
      </p>
      <h1>{titulo}</h1>
      <p>
        {en
          ? "Every safe, door, keypad and computer code we could confirm, with how to find it in the game and the source for each one. Codes listed by only one source are flagged."
          : "Todos os códigos de cofres, portas, teclados e computadores que conseguimos confirmar, com como achar cada um no jogo e a fonte. Códigos citados por uma fonte só vêm marcados."}
      </p>
      <ListaCodigos codigos={D.codigos} fontes={D.fontes} en={en} />
      <section>
        <h2>
          <Shuffle size={20} aria-hidden /> {en ? "Random codes (no fixed code)" : "Códigos aleatórios (não existe código fixo)"}
        </h2>
        <ul className="codigos-lista">
          {D.aleatorios.map((a) => (
            <li key={a.alvo} className="codigo">
              <b>{en ? a.alvoEn : a.alvo}</b>
              <p>{en ? a.comoEn : a.como}</p>
              <p className="codigo__fontes">
                {en ? "Sources: " : "Fontes: "}
                {a.fontes.map((f, i) => (
                  <span key={f}>
                    {i > 0 && ", "}
                    <a href={D.fontes[f].url} target="_blank" rel="noopener nofollow">
                      {D.fontes[f].nome}
                    </a>
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{en ? "Quick answers" : "Respostas rápidas"}</h2>
        {faq.map(([q, a]) => (
          <div key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </div>
        ))}
      </section>
      <p className="fonte-dados">
        {en
          ? "Codes compiled from public guides (GameRant, Dexerto, VGC, KeenGamer, games.gg, eGamers, IBTimes), with descriptions written by Rota Leonida. Found a wrong code? Let us know through the map's suggestion button."
          : "Códigos reunidos de guias públicos (GameRant, Dexerto, VGC, KeenGamer, games.gg, eGamers, IBTimes), com textos escritos pela Rota Leonida. Achou um código errado? Avise pelo botão de sugestão do mapa."}
      </p>
      <p className="troca-idioma">
        <Link prefetch={false} href={en ? "/codigos" : "/en/codes"} hrefLang={en ? "pt-BR" : "en"}>
          {en ? "Ler em português" : "Read in English"}
        </Link>
      </p>
    </>
  );
}
