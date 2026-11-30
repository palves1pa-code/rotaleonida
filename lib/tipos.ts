// Modelo de dados da Rota Leonida. Pensado para as próximas fases:
// camadas (veículos, easter eggs, colecionáveis, online), capítulos/spoiler, premium e fotos próprias.

export type CategoriaId =
  | "hoteis" | "comida" | "vida-noturna" | "lojas" | "servicos" | "transporte" | "lazer"
  | "pontos-turisticos" | "servicos-publicos" | "escritorios" | "residencial" | "industria"
  | "natureza" | "edificios";

export type Camada = "leonida" | "veiculos" | "easter-eggs" | "colecionaveis" | "missoes" | "online";

export interface Categoria {
  id: CategoriaId;
  nome: string;
  singular: string;
  cor: string;
  icone: string;
  descricao: string;
  tags: string[];
  palavras: string[];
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
