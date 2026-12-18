import type { Metadata } from "next";
import Link from "next/link";
import fontes from "@/data/fontes.json";
import { HeroLeonida } from "@/components/marca/HeroLeonida";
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
      <HeroLeonida prioridade comPlaca />
      <span className="rotulo-placa">Saída 6 · Vice City</span>
      <h1>Sobre a Rota Leonida</h1>
      <p>
        A Rota Leonida é um mapa interativo de Leonida feito por fãs, em português, pensado para usar no celular ao lado do
        console. Hoje ele reúne {formatarNumero(PONTOS.length)} pontos de referência, com o tipo de cada lugar, a região e o
        lugar real na Flórida que inspirou cada construção.
      </p>
      <p>
        O mapa com todos os locais, as fotos, a história por capítulo e os guias são grátis. Com uma conta grátis (login
        com o Google), seu progresso fica salvo na nuvem: achados, missões e favoritos em qualquer aparelho. O{" "}
        <Link prefetch={false} href="/termos">Passe Leonida</Link> é um pagamento único que libera a versão completa: rotas traçadas no
        mapa, pinos ilimitados, ranking dos carros raros, armas lendárias e mapa offline. É o que mantém o projeto no ar.
      </p>

      <h2>Aviso legal</h2>
      <p>{AVISO_LEGAL}</p>
      <p>
        A identidade visual da Rota Leonida é própria: não usamos logos, tipografia, artes nem personagens oficiais da
        Rockstar. As fotos de veículos, armas raras, cartas colecionáveis e easter eggs são capturas do jogo cedidas pelo Map Genie, com autorização.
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
        Categorias e classificação dos lugares são nossas, feitas a partir das etiquetas e dos nomes do gtadb. Veículos, armas raras, cartas colecionáveis e
        easter eggs vêm do Map Genie, traduzidos com autorização deles; não usamos dados de outros mapas sem permissão.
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
        Para navegar no mapa não precisa de conta. O login com o Google é grátis: salva seu progresso na nuvem para continuar em
        qualquer aparelho e guarda o Passe Leonida, se você comprar.
      </p>
      <p>
        Com login, guardamos seu nome, e-mail e foto da conta Google, o seu progresso no mapa (locais achados, missões,
        favoritos, pinos, arsenais e o capítulo do anti-spoiler) e, se você comprar o Passe, a situação do pagamento. O
        pagamento é feito no Mercado Pago: dados de cartão e CPF nunca passam por nós. Só você e a administração da Rota
        Leonida (para dar suporte e liberar o Passe) têm acesso a esses dados, e eles não são vendidos nem compartilhados.
        Para apagar sua conta e seus dados, fale com a gente. Detalhes na{" "}
        <Link prefetch={false} href="/privacidade">Política de Privacidade</Link>.
      </p>

      <h2>Achou um erro?</h2>
      <p>
        Os pontos vêm da comunidade de mapeamento do GTA VI. Correções nos dados de origem podem ser enviadas no{" "}
        <a href="https://github.com/rolux/gtadb.org" target="_blank" rel="noopener noreferrer">projeto gtadb.org</a>. Em breve
        você também poderá sugerir locais direto pela Rota Leonida.
      </p>
      <p>
        <Link prefetch={false} href="/categorias">Ver todas as categorias →</Link>
      </p>
    </Pagina>
  );
}
