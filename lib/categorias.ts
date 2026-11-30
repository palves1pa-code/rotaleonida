import lista from "@/data/categorias.json";
import type { Categoria, CategoriaId } from "./tipos";

export const CATEGORIAS = lista as Categoria[];
export const CATEGORIA_POR_ID = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c])) as Record<CategoriaId, Categoria>;
export const categoriaPorIndice = (i: number) => CATEGORIAS[i];
