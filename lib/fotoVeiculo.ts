// Foto (render) dos veículos: GTA Boss (uso autorizado, com crédito), hospedada por nós em /midia/v/<id>.webp.
// data/fotos-veiculos.json lista os ids que têm foto.
import ids from "@/data/fotos-veiculos.json";
import { midia } from "@/lib/site";

const COM_FOTO = new Set<string>(ids as string[]);

export const temFotoVeiculo = (id: string) => COM_FOTO.has(id);
export const urlFotoVeiculo = (id: string) => (COM_FOTO.has(id) ? midia(`/midia/v/${id}.webp`) : null);
