import type { Metadata } from "next";
import Link from "next/link";
import fontes from "@/data/fontes.json";
import { HeroPorDoSol } from "@/components/marca/HeroPorDoSol";
import { Pagina } from "@/components/Pagina";
import { AVISO_LEGAL, CREDITO_MAPA } from "@/lib/site";
import { PONTOS } from "@/lib/dados";
import { formatarNumero } from "@/lib/texto";

export const metadata: Metadata = {
  title: "Sobre, créditos e licenças",
  description: "Quem faz a Rota Leonida, de onde vêm os dados do mapa e as licenças de cada parte.",
  alternates: { canonical: "/sobre" },
};

export default function Sobre() {
  return (
    <Pagina>
      <HeroPorDoSol prioridade />
      <span className="rotulo-placa">Saída 6 · Vice City</span>
      <h1>Sobre a Rota Leonida</h1>
      <p>
        A Rota Leonida é um mapa interativo de Leonida feito por fãs, em português, pensado para usar no celular ao lado do
        console. Hoje ele reúne {formatarNumero(PONTOS.length)} pontos de referência, com o tipo de cada lugar, a região e o
        lugar real na Flórida que inspirou cada construção. Você pode marcar o que já encontrou, salvar favoritos e pinos,
        seguir as missões por capítulo sem spoiler e montar rotas.
      </p>

      <h2>Aviso legal</h2>
      <p>{AVISO_LEGAL}</p>
      <p>
        A identidade visual da Rota Leonida é própria: não usamos logos, tipografia, artes nem personagens oficiais da
        Rockstar. As fotos de veículos e armas raras são capturas do jogo cedidas pelo Map Genie, com autorização.
      </p>

      <h2>Créditos e licenças</h2>
      <p>{CREDITO_MAPA}</p>
      <ul>
        {fontes.map((f) => (
          <li key={f.id}>
            <strong>{f.nome}</strong>: {f.usado}. Licença{" "}
            <a href={f.licencaUrl} target="_blank" rel="noopener noreferrer">
              {f.licenca}
            </a>
            . Fonte: <a href={f.url} target="_blank" rel="noopener noreferrer">{new URL(f.url).hostname}</a> ·{" "}
            <a href={f.repositorio} target="_blank" rel="noopener noreferrer">mais informações</a>.
          </li>
        ))}
      </ul>
      <p>
        Alterações feitas por nós sobre os dados do gtadb: tradução e agrupamento em categorias em português (incluindo
        classificação automática pelo nome do local), conversão das imagens do mapa para WebP e reorganização em um único
        arquivo PMTiles. Os dados derivados seguem sob a mesma licença CC BY 4.0.
      </p>
      <p>
        Categorias e classificação dos lugares são nossas, feitas a partir das etiquetas e dos nomes do gtadb. Veículos e
        armas raras vêm do Map Genie, traduzidos com autorização deles; não usamos dados de outros mapas sem permissão.
      </p>
      <p>Componentes de software:</p>
      <ul>
        <li>
          <a href="https://maplibre.org" target="_blank" rel="noopener noreferrer">MapLibre GL JS</a> (BSD-3-Clause) e{" "}
          <a href="https://protomaps.com/docs/pmtiles" target="_blank" rel="noopener noreferrer">PMTiles</a> (BSD-3-Clause)
        </li>
        <li>
          Ícones <a href="https://lucide.dev" target="_blank" rel="noopener noreferrer">Lucide</a> (ISC)
        </li>
        <li>Fontes Barlow e Barlow Condensed: SIL Open Font License (uso comercial liberado)</li>
      </ul>

      <h2>Seus dados</h2>
      <p>
        Dá para usar tudo sem conta: o que você marca fica salvo no navegador deste aparelho. Se preferir, entre com sua
        conta Google para salvar na nuvem e continuar em qualquer aparelho.
      </p>
      <p>
        Com login, guardamos apenas seu nome, e-mail e foto da conta Google (para identificar você) e o seu progresso no
        mapa: locais achados, missões concluídas, favoritos, pinos, arsenais e o capítulo do anti-spoiler. Ninguém além de
        você tem acesso a esses dados, e eles não são vendidos nem compartilhados. Para apagar sua conta e seus dados, fale
        com a gente. Detalhes na <Link href="/privacidade">Política de Privacidade</Link>.
      </p>

      <h2>Achou um erro?</h2>
      <p>
        Os pontos vêm da comunidade de mapeamento do GTA VI. Correções nos dados de origem podem ser enviadas no{" "}
        <a href="https://github.com/rolux/gtadb.org" target="_blank" rel="noopener noreferrer">projeto gtadb.org</a>. Em breve
        você também poderá sugerir locais direto pela Rota Leonida.
      </p>
      <p>
        <Link href="/categorias">Ver todas as categorias →</Link>
      </p>
    </Pagina>
  );
}
