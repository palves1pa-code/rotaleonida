// Imagens do mapa a partir dos SVGs oficiais de /brand/markers (v2: 48×58, âncora no centro da base).
//
// - "cat-<id>": marcador padrão da marca com o ícone da categoria (Lucide, ISC) em branco no centro,
//   para distinguir os tipos de lugar. Forma, cores, moldura e ponta são as do arquivo da marca.
// - "marcador-achado" / "marcador-destaque" / "marcador-premium": arquivos da marca sem alteração.
// - "cluster-36|44|52": o mesmo marcador padrão sem a ponta (quadrado verde com moldura branca),
//   nos tamanhos 36 / 44 / 52 px descritos no BRAND.md.
import { Anchor, Banknote, Beer, Briefcase, Building, Building2, Camera, Car, CarFront, Caravan, Cross, Crosshair, Droplets, Factory, FerrisWheel, Fuel, Gem, Handshake, Home, Hotel, House, Landmark, Lock, Music, Palmtree, PenTool, Plane, Sandwich, Scissors, Shield, Shirt, ShoppingBag, ShoppingBasket, Smartphone, SprayCan, Store, Target, TrainFront, Trees, Trophy, Truck, Utensils, Wrench, Flag, Bookmark, Egg, Layers, type IconNode } from "lucide";
import { CATEGORIAS, GRUPO_POR_ID } from "@/lib/categorias";
import { COR, MARCA } from "@/lib/marca";

const ICONES: Record<string, IconNode> = {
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

export const ESCALA = 2; // imagens rasterizadas em 2x (pixelRatio 2)
export const TAMANHOS_CLUSTER = [36, 44, 52] as const;

function svgDoIcone(no: IconNode, cor: string = COR.branco) {
  const filhos = no
    .map(([tag, a]) => `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(" ")}/>`)
    .join("");
  return `<g fill="none" stroke="${cor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${filhos}</g>`;
}

/** Ajusta width/height do SVG (mantendo o viewBox) para rasterizar no tamanho certo */
function redimensionar(svg: string, w: number, h: number) {
  return svg.replace(/<svg([^>]*?)\swidth="[^"]*"\s+height="[^"]*"/, `<svg$1 width="${w}" height="${h}"`);
}

function carregar(svg: string, w: number, h: number): Promise<HTMLImageElement> {
  return new Promise((ok, erro) => {
    const img = new Image(w, h);
    img.onload = () => ok(img);
    img.onerror = erro;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

const texto = (url: string) => fetch(url).then((r) => r.text());

export async function imagensDoMapa(): Promise<[string, HTMLImageElement][]> {
  const [padrao, achado, destaque, premium] = await Promise.all([
    texto(MARCA.marcador.padrao),
    texto(MARCA.marcador.achado),
    texto(MARCA.marcador.destaque),
    texto(MARCA.marcador.premium),
  ]);
  const W = 48 * ESCALA, H = 58 * ESCALA;
  const tarefas: [string, Promise<HTMLImageElement>][] = [];

  // Área interna do marcador: quadrado de 36 px a partir de (6,6); ícone Lucide de 24 px centralizado
  // Cada grupo tem sua cor (a mesma do painel): fundo do marcador na cor do grupo e ícone escuro
  for (const c of CATEGORIAS) {
    const cor = GRUPO_POR_ID[c.grupo]?.cor;
    const icone = svgDoIcone(ICONES[c.icone] ?? Building, cor ? COR.noite : COR.branco);
    // marcador padrão da v2: troca o sol do centro pelo ícone da categoria e o verde pela cor do grupo
    const semSol = padrao.replace(/<circle cx="24" cy="24"[^>]*\/>/, "");
    const base = cor ? semSol.replace(/(<rect x="7" y="7" width="34" height="34" rx="8" fill=")url\(#mkf\)"/, `$1${cor}"`) : semSol;
    const svg = base.replace("</svg>", `<g transform="translate(12 12)">${icone}</g></svg>`);
    tarefas.push([`cat-${c.id}`, carregar(redimensionar(svg, W, H), W, H)]);
  }
  // Missão: marcador padrão da marca com uma bandeira
  {
    const semSolM = padrao.replace(/<circle cx="24" cy="24"[^>]*\/>/, "");
    const svg = semSolM.replace("</svg>", `<g transform="translate(12 12)">${svgDoIcone(Flag)}</g></svg>`);
    tarefas.push(["missao", carregar(redimensionar(svg, W, H), W, H)]);
    // Pino próprio do jogador: marcador padrão com um marcador de página
    const pino = semSolM.replace("</svg>", `<g transform="translate(12 12)">${svgDoIcone(Bookmark)}</g></svg>`);
    tarefas.push(["pino", carregar(redimensionar(pino, W, H), W, H)]);
  }
  tarefas.push(["marcador-achado", carregar(redimensionar(achado, W, H), W, H)]);
  tarefas.push(["marcador-destaque", carregar(redimensionar(destaque, W, H), W, H)]);
  tarefas.push(["marcador-premium", carregar(redimensionar(premium, W, H), W, H)]);

  // Cluster = marcador sem a ponta (remove o <path> e corta o viewBox em 48×48)
  const semPonta = padrao
    .replace(/<path d="M18 44h12l-6 9z"[^>]*\/>/, "")
    .replace(/<circle cx="24" cy="24"[^>]*\/>/, "")
    .replace('viewBox="0 0 48 58"', 'viewBox="0 0 48 48"');
  for (const t of TAMANHOS_CLUSTER) {
    const px = t * ESCALA;
    tarefas.push([`cluster-${t}`, carregar(redimensionar(semPonta, px, px), px, px)]);
  }

  return Promise.all(tarefas.map(async ([nome, p]) => [nome, await p] as [string, HTMLImageElement]));
}
