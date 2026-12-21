// Tipos da página Progresso (/progresso): o "menu Progresso" do jogo, montado no servidor
// a partir de data/progresso.json (o que o menu do jogo mostra) + os nossos dados (veículos, armas, mapa, missões).

export interface LinkPg {
  rotulo: string;
  href: string;
}

export interface ItemPg {
  /** id estável, usado para marcar "já tenho" (prefixado por seção) */
  id: string;
  nome: string;
  foto?: string | null;
  /** texto do jogo (menu Progresso) quando houver; senão, o nosso */
  descricao?: string | null;
  /** "jogo": nome/descrição vistos no menu do jogo; "site": só dos nossos dados */
  origem: "jogo" | "site";
  campos?: [string, string][];
  /** atributos de 0 a 10 */
  stats?: [string, number][];
  nivelCorrida?: [number, number] | null;
  ultimate?: boolean;
  links?: LinkPg[];
}

export interface GrupoPg {
  id: string;
  nome: string;
  descricao?: string | null;
  /** total que o jogo mostra (null se não apareceu) */
  total: number | null;
  itens: ItemPg[];
  links?: LinkPg[];
}

export interface AbaPg {
  id: string;
  nome: string;
  descricao?: string | null;
  total: number | null;
  grupos?: GrupoPg[];
  itens?: ItemPg[];
  links?: LinkPg[];
}

export interface SecaoPg {
  id: string;
  nome: string;
  resumo: string;
  capa: string | null;
  /** número grande do cartão (ex.: 557 veículos) */
  total: number | null;
  rotuloTotal?: string;
  abas: AbaPg[];
  links?: LinkPg[];
  /** cartão que só leva para outra página do site */
  href?: string;
}
