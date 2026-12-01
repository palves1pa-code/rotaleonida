# Rota Leonida

Mapa interativo de Leonida, em português, feito por fãs. Projeto sem vínculo com a Rockstar Games ou a Take-Two.

**Stack:** Next.js (App Router) + TypeScript + MapLibre GL JS + PMTiles. Hospedagem na Vercel (push na `main` publica).

## Rodar localmente

```bash
npm install
npm run dev
```

## Dados

| Arquivo | O que é |
| --- | --- |
| `data/fontes/gtadb-landmarks.json` | Base original do gtadb.org (CC BY 4.0) |
| `data/categorias.json` | Categorias PT-BR: tags de origem e palavras-chave para classificação |
| `data/pontos.json` | Modelo completo (gerado), usado nas páginas estáticas |
| `public/data/pontos.min.json` | Formato compacto (gerado), carregado pelo mapa |
| `public/tiles/leonida.pmtiles` | Imagens do mapa (WebP, zoom 0–6 do gtadb) em um único arquivo |

Atualizar pontos a partir do gtadb:

```bash
npm run dados:baixar && npm run dados:gerar
```

Regerar o mapa (baixa ~31 mil tiles, converte para WebP e empacota):

```bash
pip install pmtiles pillow
python3 scripts/build_tiles.py --cache .cache/tiles --out public/tiles/leonida.pmtiles --maxz 6
```

### Coordenadas

O gtadb trata o mundo do GTA VI como um quadrado de 32.768 unidades com centro em (0,0). O tile gtadb
`{z},{linha},{coluna}` equivale ao tile XYZ `(z+2, coluna, linha)`, e as coordenadas do jogo viram lng/lat
"falsos" em Web Mercator (`lib/coords.ts`).

## Identidade visual

A marca oficial fica em `brand/` (leia `brand/BRAND.md`). Não redesenhe o logo em CSS.

- `brand/tokens/tokens.css` é importado no layout raiz; todo estilo usa as variáveis `--rl-*`.
  Código que não lê CSS (MapLibre, manifest) usa `lib/marca.ts`, que lê `brand/tokens/tokens.json`.
- `scripts/copiar-marca.mjs` copia logos, ícones, marcadores e imagem social para `public/marca/`
  antes do `dev` e do `build` (a cópia não vai para o git).
- Marcadores do mapa: `components/mapa/icones.ts` monta as imagens a partir de `brand/markers/*.svg`.
- Os textos do mapa usam Barlow Condensed em glyphs PBF (`public/glyphs/`), gerados com `fontnik`
  a partir dos TTF do Google Fonts (OFL), faixas `0-255`, `256-511` e `8192-8447`.

## Variáveis de ambiente (opcionais)

| Variável | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL canônica (ex.: `https://rotaleonida.com`). Padrão: domínio de produção da Vercel |
| `NEXT_PUBLIC_MIDIA_URL` | Base pública das fotos no Cloudflare R2. Sem ela, as fotos não aparecem |
| `NEXT_PUBLIC_TILES_URL` | Para servir o PMTiles de outro lugar (CDN/R2) |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase (login e progresso na nuvem). Sem ela, o login não aparece |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Chave pública (publishable/anon) do mesmo projeto |

Banco: rode `supabase/migrations/0001_dados_usuario.sql` no SQL Editor do Supabase (tabela `dados_usuario` com RLS).

## Arquitetura para as próximas fases

- `lib/tipos.ts`: modelo `Ponto` já com camada, capítulo, nível de spoiler, fotos, fonte e `premium`.
- `lib/progresso/`: interface `ProgressoStore`; hoje `localStorage`, na Fase 2 Supabase.
- `lib/dados.ts`: acesso aos dados no servidor; trocar por Supabase mantendo as funções.
- `/local/[slug]`: uma página estática por ponto com nome.

## Créditos

Mapa e pontos de referência: GTA VI Mapping Community / [gtadb.org](https://map.gtadb.org) (CC BY 4.0).
Ícones Lucide (ISC). MapLibre e PMTiles (BSD-3-Clause).
