// Busca por pergunta: frases que o jogador digita ("onde corto o cabelo", "pintar o carro")
// viram um atalho para as categorias certas do mapa, com a resposta do FAQ quando existe.
import faq from "@/data/faq.json";
import { normalizar } from "./texto";
import { traduzir, type Idioma } from "./traducao";
import type { CategoriaId } from "./tipos";

export interface Intencao {
  id: string;
  titulo: string;
  /** palavras ou trechos (sem acento, minúsculas); basta um aparecer na busca */
  gatilhos: string[];
  categorias: CategoriaId[];
  /** id da pergunta em data/faq.json cuja resposta aparece no atalho */
  faq?: string;
}

export const INTENCOES: Intencao[] = [
  { id: "cabelo", titulo: "Cortar o cabelo", gatilhos: ["cabelo", "barbeir", "barbearia", "penteado", "salao", "cortar", "corte de", "barba", "haircut", " hair", "barber", "salon", "el pelo", "peluquer"], categorias: ["barbearias"], faq: "cabelo" },
  { id: "roupa", titulo: "Comprar roupas", gatilhos: ["roupa", "camiseta", "camisa", "calca", "tenis", "sapato", "bone", "vestir", "visual", "look", "clothes", "clothing", "shirt", "shoes", "outfit", "ropa", "zapato"], categorias: ["roupas"], faq: "roupas" },
  { id: "tatuagem", titulo: "Fazer tatuagem", gatilhos: ["tatuagem", "tatuar", "tattoo", "tatoo", "tatuaje"], categorias: ["tatuagem"] },
  { id: "consertar", titulo: "Consertar ou personalizar o carro", gatilhos: ["consert", "arrumar", "reparar", "mecanic", "oficina", "tunar", "customiz", "modificar", "personalizar carro", "repair", "fix car", "mechanic", "garage", "customize", " tune", "taller", "arreglar"], categorias: ["oficinas"], faq: "conserto" },
  { id: "pintar", titulo: "Pintar o carro", gatilhos: ["pintar", "pintura", "cor do carro", "pay n spray", "spray", "paint", "respray"], categorias: ["oficinas", "pintura"], faq: "conserto" },
  { id: "lavar", titulo: "Lavar o carro", gatilhos: ["lavar", "lava jato", "lavagem", "car wash", "wash", "lavado", "lavadero"], categorias: ["lava-jato"] },
  { id: "abastecer", titulo: "Abastecer", gatilhos: ["abastecer", "gasolina", "combustivel", "posto", "fuel", "gas station", "refuel", "gasolinera", "repostar"], categorias: ["postos"] },
  { id: "armas", titulo: "Comprar armas", gatilhos: ["comprar arma", "loja de arma", "municao", "silenciador", "ammu", "buy gun", "gun store", "weapon", "ammo", "suppressor", "armeria"], categorias: ["armas"], faq: "silenciador" },
  { id: "dinheiro", titulo: "Ganhar dinheiro", gatilhos: ["dinheiro", "grana", "ganhar", "assaltar", "assalto", "roubar", "vender carro", "money", "cash", " rob ", "robbery", "heist", "sell car", "dinero", "ganar", "robar", "atraco", "vender auto", "vender coche"], categorias: ["veiculos-raros", "veiculos-moses", "penhores", "mercados"], faq: "ganhar-dinheiro" },
  { id: "banco", titulo: "Banco e conta", gatilhos: ["banco", "conta bancaria", "abrir conta", "depositar", "deposito", "bank", "account", "deposit", "cuenta"], categorias: ["bancos"], faq: "abrir-conta" },
  { id: "comer", titulo: "Comer", gatilhos: ["comer", "comida", "fome", "lanche", "restaurante", "food", " eat", "hungry", "restaurant", "hambre"], categorias: ["restaurantes", "lanchonetes"] },
  { id: "hospital", titulo: "Hospitais", gatilhos: ["hospital", "morri", "morro", "morrer", "died", " die ", "death", "muerte", " mori", "morir"], categorias: ["saude"], faq: "morrer" },
];

type Pergunta = { id: string; pergunta: string; resposta: string | null };
const RESPOSTAS = new Map<string, Pergunta>(
  (faq as { temas: { perguntas: Pergunta[] }[] }).temas.flatMap((t) => t.perguntas).map((q) => [q.id, q]),
);

/** Resposta do FAQ para o atalho; traduzida quando há entrada no dicionário (senão, em português) */
export function respostaFaq(id?: string, idioma: Idioma = "pt"): string | null {
  const r = id ? (RESPOSTAS.get(id)?.resposta ?? null) : null;
  return r ? traduzir(idioma, r) : null;
}

/** Atalhos que combinam com o texto da busca (no máximo 2) */
export function intencoesDaBusca(texto: string, idioma: Idioma = "pt"): Intencao[] {
  const t = ` ${normalizar(texto).replace(/[^a-z0-9 ]+/g, " ")} `;
  if (t.trim().length < 3) return [];
  return INTENCOES.filter((i) => i.gatilhos.some((g) => t.includes(g)))
    .slice(0, 2)
    .map((i) => (idioma === "pt" ? i : { ...i, titulo: traduzir(idioma, i.titulo) }));
}

/** Título do atalho no idioma pedido */
export const tituloIntencao = (i: Intencao, idioma: Idioma = "pt") => traduzir(idioma, i.titulo);
