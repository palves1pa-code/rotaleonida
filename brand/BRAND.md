# Rota Leonida — guia de identidade

Conceito escolhido: **E · Placa Verde em Vice**. A placa verde de rodovia americana com o céu de pôr do sol de Vice City atrás. A placa diz "mapa e rota"; o céu diz "GTA 6 / Vice City" sem usar nada da Rockstar.

Este pacote fica em `/brand` no repositório. Use os arquivos daqui; não redesenhe o logo em CSS.

## Arquivos

| Arquivo | Uso |
|---|---|
| `logo/rota-leonida-placa.svg` | Logo principal (a placa). Hero, página Sobre, telas de carregamento |
| `logo/rota-leonida-placa-por-do-sol.svg` / `.png` | Placa com o céu e a pista. Hero da home, banners |
| `logo/rota-leonida-horizontal-fundo-escuro.svg` | Cabeçalho do app (fundo asfalto) |
| `logo/rota-leonida-horizontal-fundo-claro.svg` | Cabeçalho em páginas claras, e-mails, documentos |
| `icon/icon.svg`, `icon/png/icon-192.png`, `icon-512.png` | Ícone do app / PWA |
| `icon/icon-maskable.svg`, `icon/png/icon-maskable-512.png` | Ícone "maskable" do manifest (Android) |
| `icon/png/apple-touch-icon.png` | iOS (180 px) |
| `icon/favicon.svg`, `icon/favicon.ico` | Favicon (versão simplificada para 16–48 px) |
| `markers/*.svg` e `*@2x.png` | Marcadores do mapa (48×56, ponta embaixo = local exato) |
| `social/og-image.png` | Open Graph / compartilhamento (1200×630) |
| `tokens/tokens.css` | Variáveis CSS (cores, fontes, raios, espaços) |
| `tokens/tokens.json` | Mesmos valores em JSON (para Tailwind ou scripts) |

Todo texto dos SVGs já está convertido em curvas, então o logo não depende de fonte instalada.

## Cores

| Nome | Hex | Papel |
|---|---|---|
| Verde Rodovia | `#0F6B4B` | Marca. Placas, botão principal, marcador padrão, clusters |
| Branco Placa | `#F7F7F2` | Texto sobre escuro, moldura das placas e marcadores |
| Rosa Vice | `#FF4F8B` | Destaque: chip/filtro ativo, favoritos, marcador destaque |
| Rosa escuro | `#C2185B` | Rosa para **texto** em fundo claro |
| Laranja | `#FF8A3D` | Premium, avisos |
| Manga | `#FFC145` | "Achado", rotas desenhadas no mapa, foco do teclado |
| Asfalto | `#16181D` | Fundo do app |
| Asfalto 2 / 3 | `#22252C` / `#2E323B` | Superfícies / bordas |
| Cinza | `#B5B8BF` | Texto secundário |

Contraste já conferido: branco no verde 6,1:1 · branco no asfalto 16,5:1 · rosa no asfalto 5,7:1 · asfalto no manga 11:1 · manga no verde 4,0:1 (**só texto grande**, como o "SAÍDA 6" da placa).

Não use: rosa como texto em fundo claro (2,9:1, reprova), degradês suaves (o céu é sempre em **faixas sólidas**: rosa → laranja → manga), e mais de um destaque forte por tela.

## Tipografia

- **Barlow Condensed** 800 — títulos, números, logo, rótulos de placa. 600 com `letter-spacing: 0.14em` e CAIXA ALTA para rótulos estilo "SAÍDA 6 · VICE CITY".
- **Barlow** 400/600 — corpo, filtros, listas, popups.
- Carregar com `next/font/google` (`Barlow_Condensed` pesos 600 e 800; `Barlow` pesos 400 e 600) e ligar às variáveis `--rl-font-display` e `--rl-font-body`.

## Componentes (como aplicar no mapa)

- **Cabeçalho**: fundo asfalto, faixa fina do céu no topo (6 px rosa + 4 px laranja), logo horizontal fundo escuro à esquerda.
- **Botões e chips**: cantos de placa (`--rl-radius-sm`, 6 px), nunca pílula. Chip ativo = rosa com texto asfalto. Botão principal = verde com moldura de placa (`--rl-sign-ring`).
- **Filtros Todos / Achados / Faltam**: grupo de chips; "Achados" mostra um ponto manga.
- **Marcadores**: usar os SVGs de `markers/`. Âncora do ícone no **centro da base** (a ponta). Padrão = verde; achado = manga com check; destaque = rosa com estrela; premium = laranja com cadeado.
- **Clusters**: quadrado verde com moldura branca (mesma forma do marcador, sem ponta), número em Barlow Condensed 800 branco. Escala por quantidade: 36 / 44 / 52 px.
- **Popup do local**: superfície asfalto 2, raio 10 px, título em Barlow Condensed 800, rótulo da região em CAIXA ALTA espaçada (manga), botão "Marcar como achado" verde → vira manga com check quando marcado.
- **Rotas desenhadas no mapa** (futuro): linha manga tracejada, como faixa de pista.
- **Foco do teclado**: contorno manga de 3 px.

## Regras legais (não negociáveis)

- Nada de logo "VI", tipografia, artes, capturas ou personagens oficiais da Rockstar na identidade.
- Não usar "GTA" no logo. Pode aparecer em texto descritivo e SEO ("mapa do GTA 6").
- Rodapé e página Sobre com: "Projeto de fã, sem vínculo com a Rockstar Games ou a Take-Two Interactive. Grand Theft Auto e GTA são marcas registradas da Take-Two Interactive."
- Crédito do mapa base: "Mapa e pontos de referência: GTA VI Mapping Community / gtadb.org (CC BY 4.0)".
- Fontes Barlow e Barlow Condensed: SIL Open Font License (uso comercial liberado).
