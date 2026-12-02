import lista from "@/data/categorias.json";
import type { Categoria, CategoriaId, Grupo } from "./tipos";

/** Grupos por objetivo (Dinheiro e crime, Armas e veículos...), cada um com suas categorias */
type GrupoBruto = Omit<Grupo, "categorias"> & { categorias: Omit<Categoria, "grupo">[] };
export const GRUPOS: Grupo[] = (lista as unknown as GrupoBruto[]).map((g) => ({
  ...g,
  categorias: g.categorias.map((c) => ({ ...c, grupo: g.id })),
}));

/** Todas as categorias numa lista só (a ordem define o índice usado em pontos.min.json) */
export const CATEGORIAS: Categoria[] = GRUPOS.flatMap((g) => g.categorias);
export const CATEGORIA_POR_ID = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c])) as Record<CategoriaId, Categoria>;
export const GRUPO_POR_ID = Object.fromEntries(GRUPOS.map((g) => [g.id, g])) as Record<string, Grupo>;
export const categoriaPorIndice = (i: number) => CATEGORIAS[i];

/** Cor do grupo de uma categoria */
export const corDaCategoria = (id: CategoriaId) => GRUPO_POR_ID[CATEGORIA_POR_ID[id]?.grupo]?.cor ?? "#4CC38A";
