# Rota Leonida — guia de identidade v3

Esta versão **substitui a v1 e a v2**. Apague os arquivos e estilos antigos da marca antes de aplicar.

A marca agora é **Vice City rosa**:

- **Placa verde de rodovia horizontal**, com "SAÍDA 6 · VICE CITY", "ROTA LEONIDA" e a seta de saída, contornada por **neon rosa**.
- **Cena de pôr do sol pastel**: céu rosa → pêssego → dourado, sol listrado com brilho, **prédios art déco** rosados com neon ciano e rosa no topo, **mar turquesa** com reflexo, **coqueiros** em vinho e rosa e areia na frente.
- **Mapa de ruas de Vice City** surgindo de trás dos prédios, só no céu, cada vez mais apagado para cima.
- **Interface escura puxada para o vinho**, com o rosa neon como cor de ação.

Toda a arte é desenho próprio. Nada de logo "VI", fontes, personagens ou artes oficiais da Rockstar.

## Onde colocar

Copie esta pasta para `public/brand/` (as imagens são servidas em `/brand/...`). Importe `tokens/tokens.css` e depois `tokens/components.css` no layout raiz.

Para referência visual exata do menu, abra `referencia/menu-lateral.png` e `referencia/menu-lateral.html`. Esse HTML usa só as classes de `components.css`: o menu do site deve ficar igual a ele.

## Arquivos

### Logo
| Arquivo | Uso |
|---|---|
| `logo/rota-leonida-placa.svg` / `.png` | Logo principal: a placa com neon. Topo de páginas, Sobre, telas de carregamento |
| `logo/rota-leonida-placa-compacta.svg` / `.png` | Sem a linha "SAÍDA 6". Barra superior, espaços apertados |
| `logo/rota-leonida-placa-sem-neon.svg` / `.png` | Sem o neon. Fundos claros ou muito coloridos |
| `logo/rota-leonida-quadrado.svg` / `.png` | Cena completa 1:1 com mapa e placa. Igual à foto de perfil |

### Ícones
| Arquivo | Uso |
|---|---|
| `icon/icon.svg`, `icon/png/icon-192.png`, `icon-512.png` | Ícone do app/PWA: mini cena com a placa "RL" |
| `icon/icon-maskable.svg`, `icon/png/icon-maskable-512.png` | `purpose: "maskable"` no manifest |
| `icon/png/apple-touch-icon.png` | iOS 180 px |
| `icon/favicon.svg`, `icon/favicon.ico` | Favicon: céu, sol, mar e a placa sem texto |

### Cenas e elementos
| Arquivo | Uso |
|---|---|
| `elements/cabecalho-menu-com-placa@2x.webp` (e `.svg`) | **Topo do menu lateral**, 440×196, já com a placa. Use o WebP no site (16 KB); o SVG é pesado por causa do mapa |
| `elements/cabecalho-menu@2x.webp` (e `.svg`) | O mesmo sem a placa |
| `elements/cabecalho-largo@2x.webp` (e `.svg`) | Hero da home e topo de páginas de categoria, 1600×500 |
| `elements/cabecalho-largo-com-placa@2x.webp` (e `.svg`) | Hero com a placa no centro |
| `elements/predios-art-deco.svg` | Faixa de prédios para rodapés e telas vazias |
| `elements/mapa-ruas-vice-city.png` | Ruas de Vice City em transparência, para fundos |
| `elements/coqueiro-a.svg`, `coqueiro-b.svg` | Silhuetas em `currentColor`, para usar como máscara (marca d'água) |
| `elements/onda-divisor.svg`, `textura-granulada.svg` | Divisor em onda e grão de filme (12%, `mix-blend-mode: overlay`) |

### Mapa e redes
| Arquivo | Uso |
|---|---|
| `markers/marcador-*.svg` (+ `@2x.png`) | Padrão (verde com sol), achado (manga), destaque (rosa), premium (laranja), 48×58, âncora no **centro da base** |
| `social/og-image.jpg` / `.svg` | Open Graph 1200×630 |
| `social/foto-de-perfil-instagram.png`, `foto-de-perfil-tiktok.jpg` | Fotos de perfil oficiais |

## Cores

| Nome | Hex | Papel |
|---|---|---|
| Noite | `#17121D` | Fundo do app |
| Noite 2 / 3 | `#231B2B` / `#382C42` | Superfícies / bordas |
| Texto | `#F7EEF3` | Texto principal |
| **Neon rosa** | `#FF3D9A` | Ação: filtro ativo, bordas neon, brilho |
| Rosa céu / claro | `#FF6FA8` / `#FF8FB4` | Céu, degradês |
| Pêssego / dourado | `#FFB39A` / `#FFD49A` | Céu baixo, horizonte, fim do degradê neon |
| Manga | `#FFC145` | Achados, porcentagem, "SAÍDA 6" |
| Turquesa / clara | `#2FA9B5` / `#5FD3CF` | Mar e apoio |
| Neon ciano | `#3FF0E0` | Neon secundário e foco do teclado |
| Vinho | `#6B1F5E` | Coqueiros da frente, sombras |
| Verde placa | `#0F6B4B` (degradê `#178A62 → #0A563C`) | Placa, aba ativa, botão principal |

**Degradês:** céu (cenas), mar (cenas), neon rosa → pêssego (chip ativo, ícones de atalho), neon rosa → ciano (borda dos cards), placa (aba e botão). Texto pequeno nunca em degradê. Rosa neon como texto só em fundo escuro.

## Tipografia

- **Barlow Condensed 800 normal:** texto da placa (o logo).
- **Barlow Condensed 800 itálico:** títulos de cards e chamadas ("ROTA DO DINHEIRO").
- **Barlow Condensed 600 normal:** rótulos em CAIXA ALTA com `letter-spacing: .24em`.
- **Barlow 400/500/600:** textos, filtros e busca.
- `next/font/google`: `Barlow_Condensed({ weight: ["600","800"], style: ["normal","italic"] })` e `Barlow({ weight: ["400","500","600"] })`.

## Componentes (components.css)

- `.rl-sidebar` + `__glow` + `__palm` + `__header`: menu lateral com cena, brilho rosa e coqueiro de marca d'água.
- `.rl-section-title`: solzinho pastel + linha rosa → ciano.
- `.rl-tab[aria-selected]`: placa verde com moldura branca e brilho neon rosa.
- `.rl-chip[aria-pressed]`: degradê rosa neon com texto escuro.
- `.rl-progress__bar`: rosa → pêssego → manga, com brilho.
- `.rl-feature`: card com borda rosa → ciano, ícone em degradê rosa e coqueiro de marca d'água.
- `.rl-search`: foco com brilho ciano.
- `.rl-btn` (placa) e `.rl-btn--neon` (degradê rosa): botões principais, incluindo o do Passe.
- `.rl-sky-strip`: faixa fina de céu para topo de modais (ex.: o modal do Passe).
- `.rl-sun`: sol listrado em CSS para carregamento e estados vazios.

## Regras legais

- Nada de logo "VI", fontes, artes, personagens ou capturas oficiais da Rockstar na identidade.
- "GTA" pode aparecer em texto e SEO, nunca no logo.
- Rodapé e Sobre: "Projeto de fã, sem vínculo com a Rockstar Games ou a Take-Two Interactive. Grand Theft Auto e GTA são marcas registradas da Take-Two Interactive."
- Crédito do mapa base, que também aparece nas cenas da marca: "Mapa e pontos de referência: GTA VI Mapping Community / gtadb.org (CC BY 4.0)".
- Fontes Barlow: SIL Open Font License.
