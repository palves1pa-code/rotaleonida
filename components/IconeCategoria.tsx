import {
  Briefcase, Building, Building2, Factory, FerrisWheel, Hotel, House, Landmark, Martini,
  ShoppingBag, TrainFront, Trees, Utensils, Wrench, type LucideIcon,
} from "lucide-react";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import type { CategoriaId } from "@/lib/tipos";

const ICONES: Record<string, LucideIcon> = {
  hotel: Hotel, utensils: Utensils, martini: Martini, "shopping-bag": ShoppingBag, wrench: Wrench,
  "train-front": TrainFront, "ferris-wheel": FerrisWheel, landmark: Landmark, "building-2": Building2,
  briefcase: Briefcase, house: House, factory: Factory, trees: Trees, building: Building,
};

export function IconeCategoria({ id, tamanho = 18 }: { id: CategoriaId; tamanho?: number }) {
  const c = CATEGORIA_POR_ID[id];
  const Icone = ICONES[c.icone] ?? Building;
  return (
    <span className="icone-cat" style={{ "--cor": c.cor } as React.CSSProperties} aria-hidden>
      <Icone size={tamanho} strokeWidth={2.2} />
    </span>
  );
}
