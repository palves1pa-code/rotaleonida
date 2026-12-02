# Rota Leonida — guia de identidade v2

Esta versão **substitui** a v1 (placa verde chapada). A marca agora junta:

- **Placa Premium:** a placa verde de rodovia, com volume, reflexo e sombra. Vive no ícone.
- **Assinatura:** o nome em Barlow Condensed **itálico**, com "LEONIDA" em manga.
- **Elementos de Vice City:** céu de pôr do sol em degradê, sol listrado com brilho, mar com reflexo, coqueiros em silhueta e uma leve textura de filme.

Regra geral: **fundo escuro, cor só em degradês e acentos**. Nada chapado em blocos grandes.

## Onde colocar

Copie esta pasta para `public/brand/` (para servir as imagens em `/brand/...`). Importe `tokens/tokens.css` e depois `tokens/components.css` no layout raiz. Apague os arquivos da v1 que forem substituídos.

## Arquivos

### Logo
| Arquivo | Uso |
|---|---|
| `logo/rota-leonida-logo-fundo-escuro.svg` (+ `.png`) | Logo principal: ícone + nome + "MAPA DE LEONIDA · PT-BR". Cabeçalho do menu, home, Sobre |
| `logo/rota-leonida-logo-compacto-fundo-escuro.svg` | Mesmo logo sem a linha de baixo. Barra superior, espaços apertados |
| `logo/*-fundo-claro.*` | Versões para fundo claro (nome em escuro e rosa-escuro) |
| `logo/rota-leonida-quadrado.svg` / `.png` | Cena completa 1:1 com logo. Perfil de redes sociais, posts |

### Ícones
| Arquivo | Uso |
|---|---|
| `icon/icon.svg`, `icon/png/icon-192.png`, `icon-512.png` | Ícone do app / PWA |
| `icon/icon-maskable.svg`, `icon/png/icon-maskable-512.png` | `purpose: "maskable"` no manifest |
| `icon/png/apple-touch-icon.png` | iOS 180 px |
| `icon/favicon.svg`, `icon/favicon.ico` | Favicon (sem o "RL", que some em 16 px) |

### Elementos de Vice City
| Arquivo | Uso |
|---|---|
| `elements/cabecalho-menu.svg` (440×196) | Topo do menu lateral. O logo vai por cima, no canto inferior esquerdo |
| `elements/cabecalho-menu-com-logo.svg` | O mesmo já com o logo, se preferir uma imagem só |
| `elements/cabecalho-largo.svg` (1600×400) e `@2x.webp` | Hero da home, topo de páginas de categoria/SEO |
| `elements/cabecalho-largo-sem-coqueiros.svg` | Versão limpa para quando houver texto em cima |
| `elements/coqueiro-a.svg`, `coqueiro-b.svg` | Silhuetas em `currentColor`. Marca d'água (6–12% de opacidade) no menu e nos cards |
| `elements/sol.svg`, `sol-pequeno.svg` | Sol listrado com brilho. Telas de carregamento, estados vazios |
| `elements/reflexo-do-sol.svg` | Faixas de reflexo no mar. Decoração sob títulos |
| `elements/onda-divisor.svg` | Divisor em onda (`currentColor`), repetir na horizontal |
| `elements/textura-granulada.svg` | Grão de filme. Sobrepor em fundos grandes com `opacity: .12; mix-blend-mode: overlay` |

### Mapa e social
| Arquivo | Uso |
|---|---|
| `markers/marcador-*.svg` (+ `@2x.png`) | Marcadores 48×58: padrão (verde com sol), achado (manga com check), destaque (neon com estrela), premium (laranja com cadeado). Âncora no **centro da base** |
| `social/og-image.jpg` / `.svg` | Open Graph 1200×630 |
| `tokens/tokens.css` | Cores, degradês, fontes, raios, sombras |
| `tokens/components.css` | Receitas prontas: menu, cabeçalho, título de seção, abas, chips, barra de progresso, card de atalho, busca, foco, sol em CSS |

## Cores

| Nome | Hex | Papel |
|---|---|---|
| Noite | `#121117` | Fundo |
| Noite 2 / 3 | `#1D1B23` / `#2F2C37` | Superfícies / bordas |
| Areia | `#F2EFE8` | Texto |
| Rosa | `#FF4F8B` | Filtro ativo, início do neon |
| Laranja / Coral | `#FF8A3D` / `#FF6F5E` | Meio do neon e do céu |
| Manga | `#FFC145` | "LEONIDA", achados, porcentagem, foco |
| Verde placa | `#0F6B4B` (degradê `#178A62 → #0A563C`) | Aba ativa, ícone, marcador padrão |

**Degradês:** céu (fundos e cabeçalhos), neon rosa→laranja→manga (bordas, barra de progresso, ícones de atalho), placa (verde). Nunca use degradê em texto pequeno. Rosa puro não vai como texto em fundo claro: use o rosa-escuro `#C2185B`.

## Tipografia

- **Barlow Condensed 800 itálico:** logo, títulos de card ("ROTA DO DINHEIRO"), números grandes.
- **Barlow Condensed 600 normal:** rótulos em CAIXA ALTA com `letter-spacing: .24em` ("O QUE MOSTRAR", "MAPA DE LEONIDA").
- **Barlow 400/500/600:** texto, filtros, busca, listas.
- Carregar com `next/font/google`: `Barlow_Condensed({ weight: ["600","800"], style: ["normal","italic"] })` e `Barlow({ weight: ["400","500","600"] })`.

## Como montar o menu (referência aprovada)

1. Fundo noite + `.rl-sidebar__glow` (brilho rosa) + `.rl-sidebar__palm` (coqueiro gigante a 6%).
2. Topo: `cabecalho-menu.svg` com o logo fundo escuro por cima (48 px de altura, canto inferior esquerdo).
3. Busca → contador ("24 no mapa · 312 de 5.364 achados" + % em manga) → barra de progresso neon.
4. Abas Lugares / Vida real / História: ativa = placa verde com borda neon.
5. Filtros: Todos (ativo em neon) · Achados (quadradinho manga) · Faltam · Favoritos.
6. `.rl-section-title` "ATALHOS" → cards `.rl-feature` (Rota do dinheiro, Carros para vender, Rotas prontas).
7. `.rl-section-title` "O QUE MOSTRAR" → chips Limpar mapa / Mostrar tudo.

## Regras legais

- Nada de logo "VI", tipografia, artes, personagens ou capturas oficiais da Rockstar. Coqueiros, sol e mar daqui são desenhos próprios.
- Não usar "GTA" no logo. Pode aparecer em texto e SEO.
- Rodapé e Sobre: "Projeto de fã, sem vínculo com a Rockstar Games ou a Take-Two Interactive. Grand Theft Auto e GTA são marcas registradas da Take-Two Interactive."
- Crédito do mapa base: "Mapa e pontos de referência: GTA VI Mapping Community / gtadb.org (CC BY 4.0)".
- Fontes Barlow: SIL Open Font License.
