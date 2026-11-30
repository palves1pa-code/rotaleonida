import { Anchor, Banknote, Beer, Briefcase, Building, Building2, Camera, Car, Cross, Crosshair, Droplets, Factory, FerrisWheel, Fuel, Gem, Handshake, Home, Hotel, House, Landmark, Lock, Music, Package, Palmtree, PenTool, Plane, Sandwich, Scissors, Shield, Shirt, ShoppingBag, ShoppingBasket, Smartphone, SprayCan, Store, TrainFront, Trees, Trophy, Utensils, Wrench, type LucideIcon } from "lucide-react";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import type { CategoriaId } from "@/lib/tipos";

// Mesmos nomes de data/categorias.json ("icone") e de components/mapa/icones.ts
const ICONES: Record<string, LucideIcon> = {
  "anchor": Anchor,
  "banknote": Banknote,
  "beer": Beer,
  "briefcase": Briefcase,
  "building": Building,
  "building-2": Building2,
  "camera": Camera,
  "car": Car,
  "cross": Cross,
  "crosshair": Crosshair,
  "droplets": Droplets,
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
  "package": Package,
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
  "train-front": TrainFront,
  "trees": Trees,
  "trophy": Trophy,
  "utensils": Utensils,
  "wrench": Wrench,
};

export function IconeCategoria({ id, tamanho = 18 }: { id: CategoriaId; tamanho?: number }) {
  const Icone = ICONES[CATEGORIA_POR_ID[id]?.icone] ?? Building;
  return (
    <span className="icone-cat" aria-hidden>
      <Icone size={tamanho} strokeWidth={2.2} />
    </span>
  );
}
