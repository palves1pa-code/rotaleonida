// Modelo de dados da Rota Leonida. Pensado para as próximas fases:
// camadas (veículos, easter eggs, colecionáveis, online), capítulos/spoiler, premium e fotos próprias.

export type CategoriaId = string;

export type Camada = "leonida" | "veiculos" | "easter-eggs" | "colecionaveis" | "missoes" | "online";

export interface Categoria {
  id: CategoriaId;
  grupo: string;
  nome: string;
  singular: string;
  icone: string;
  tags: string[];
  palavras: string[];
  /** "O que fazer aqui": só fatos confirmados em fonte aberta (ver fonteOQueFazer) */
  oQueFazer: string | null;
  fonteOQueFazer: { titulo: string; url: string } | null;
  ocultaPorPadrao: boolean;
}

export interface Grupo {
  id: string;
  nome: string;
  /** cor do grupo: título no painel, fundo do ícone e do pino no mapa */
  cor: string;
  /** ícone Lucide do grupo (trilho do painel) */
  icone: string;
  descricao: string;
  categorias: Categoria[];
}

export interface Foto {
  tipo: "jogo" | "real";
  arquivo: string;
  largura: number;
  altura: number;
  fonte: string; // id em data/fontes.json
}

export interface Ponto {
  id: string;
  origemId: string;
  slug: string;
  nome: string | null;
  rua: string | null;
  bairro: string | null;
  regiao: string | null;
  /** Condado e área do polígono do gtadb onde o ponto cai */
  condado: string | null;
  area: string | null;
  categoria: CategoriaId;
  subcategoria?: string;
  camada: Camada;
  /** Coordenadas do jogo (unidades do mundo, centro em 0,0) */
  coords: { x: number; y: number };
  /** Projeção para o MapLibre (ver lib/coords.ts) */
  lngLat: [number, number];
  lugarReal: { nome: string | null; endereco: string | null; lat: number | null; lng: number | null } | null;
  status: { interior: boolean; demolido: boolean; fechado: boolean; naoConfirmado: boolean };
  descricao: string | null;
  fotos: Foto[];
  /** Capítulo da história em que o ponto aparece/libera (null = sempre) */
  capitulo: number | null;
  /** 0 = sem spoiler, 1 = spoiler leve, 2 = spoiler pesado */
  spoiler: 0 | 1 | 2;
  premium: boolean;
  temPagina: boolean;
  fonte: string;
  atualizadoEm: string | null;
}
