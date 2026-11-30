// Gera os ícones dos pontos (SVG -> imagem) a partir dos ícones Lucide (licença ISC).
import {
  Building, Building2, Briefcase, Check, Factory, FerrisWheel, Hotel, House, Landmark, Martini,
  ShoppingBag, TrainFront, Trees, Utensils, Wrench,
  type IconNode,
} from "lucide";
import { CATEGORIAS } from "@/lib/categorias";

export const ICONES: Record<string, IconNode> = {
  hotel: Hotel,
  utensils: Utensils,
  martini: Martini,
  "shopping-bag": ShoppingBag,
  wrench: Wrench,
  "train-front": TrainFront,
  "ferris-wheel": FerrisWheel,
  landmark: Landmark,
  "building-2": Building2,
  briefcase: Briefcase,
  house: House,
  factory: Factory,
  trees: Trees,
  building: Building,
};

const attrs = (a: Record<string, string | number | undefined>) =>
  Object.entries(a)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ");

export function svgDoIcone(no: IconNode, cor: string, largura = 2) {
  const filhos = no.map(([tag, a]) => `<${tag} ${attrs(a as Record<string, string>)}/>`).join("");
  return `<g fill="none" stroke="${cor}" stroke-width="${largura}" stroke-linecap="round" stroke-linejoin="round">${filhos}</g>`;
}

const TAM = 64; // px reais (pixelRatio 2 => 32 px na tela)

function marcador(cor: string, icone: IconNode, achado: boolean) {
  const fundo = achado ? cor : "#140a26";
  const traco = achado ? "#140a26" : cor;
  const check = achado
    ? `<g transform="translate(40 38)"><circle cx="11" cy="11" r="11" fill="#3dff9e" stroke="#140a26" stroke-width="3"/><g transform="translate(4 4) scale(0.58)">${svgDoIcone(Check, "#140a26", 4)}</g></g>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TAM}" height="${TAM}" viewBox="0 0 ${TAM} ${TAM}">
    <circle cx="30" cy="30" r="25" fill="${cor}" opacity="${achado ? 0.25 : 0.35}"/>
    <circle cx="30" cy="30" r="20" fill="${fundo}" stroke="${cor}" stroke-width="3" ${achado ? 'opacity="0.75"' : ""}/>
    <g transform="translate(18 18)">${svgDoIcone(icone, traco)}</g>
    ${check}
  </svg>`;
}

function carregar(svg: string): Promise<HTMLImageElement> {
  return new Promise((ok, erro) => {
    const img = new Image(TAM, TAM);
    img.onload = () => ok(img);
    img.onerror = erro;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

/** Lista de [nome da imagem, promessa da imagem] para registrar no mapa */
export function imagensDosMarcadores() {
  return CATEGORIAS.flatMap((c) => {
    const icone = ICONES[c.icone] ?? Building;
    return [
      [`cat-${c.id}`, carregar(marcador(c.cor, icone, false))],
      [`cat-${c.id}-ok`, carregar(marcador(c.cor, icone, true))],
    ] as const;
  });
}
