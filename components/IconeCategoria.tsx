import type React from "react";
import { Anchor, Banknote, Beer, Briefcase, Building, Building2, Camera, Car, CarFront, Caravan, Cross, Crosshair, Droplets, Factory, FerrisWheel, Fuel, Gem, Handshake, Home, Hotel, House, Landmark, Lock, Music, Palmtree, PenTool, Plane, Sandwich, Scissors, Shield, Shirt, ShoppingBag, ShoppingBasket, Smartphone, SprayCan, Store, Target, TrainFront, Trees, Trophy, Truck, Utensils, Wrench, Egg, Layers, type LucideIcon } from "lucide-react";
import { CATEGORIA_POR_ID, corDaCategoria } from "@/lib/categorias";
import type { CategoriaId } from "@/lib/tipos";

// Mesmos nomes de data/categorias.json ("icone") e de components/mapa/icones.ts
export const ICONES: Record<string, LucideIcon> = {
  "anchor": Anchor,
  "banknote": Banknote,
  "beer": Beer,
  "briefcase": Briefcase,
  "building": Building,
  "building-2": Building2,
  "camera": Camera,
  "car": Car,
  "car-front": CarFront,
  "caravan": Caravan,
  "cross": Cross,
  "crosshair": Crosshair,
  "droplets": Droplets,
  "egg": Egg,
  "layers": Layers,
  "factory": Factory,
  "ferris-wheel": FerrisWheel,
  "fuel": Fuel,
  "gem": Gem,
  "handshake": Handshake,
  "home": Home,
  "hotel": Hotel,
  "house": House,
  "landmark": Landmark,
  "lock": Lock,
  "music": Music,
  "palmtree": Palmtree,
  "pen-tool": PenTool,
  "plane": Plane,
  "sandwich": Sandwich,
  "scissors": Scissors,
  "shield": Shield,
  "shirt": Shirt,
  "shopping-bag": ShoppingBag,
  "shopping-basket": ShoppingBasket,
  "smartphone": Smartphone,
  "spray-can": SprayCan,
  "store": Store,
  "target": Target,
  "train-front": TrainFront,
  "trees": Trees,
  "trophy": Trophy,
  "truck": Truck,
  "utensils": Utensils,
  "wrench": Wrench,
};

export function IconeCategoria({ id, tamanho = 18 }: { id: CategoriaId; tamanho?: number }) {
  const Icone = ICONES[CATEGORIA_POR_ID[id]?.icone] ?? Building;
  return (
    <span className="icone-cat" style={{ "--c": corDaCategoria(id) } as React.CSSProperties} aria-hidden>
      <Icone size={tamanho} strokeWidth={2.2} />
    </span>
  );
}
