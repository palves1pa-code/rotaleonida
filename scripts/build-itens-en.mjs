// Versão em inglês das páginas de itens (colecionáveis, atividades, raros).
// Texto original do Map Genie (uso autorizado, com crédito), slugs próprios em inglês.
// Lê data/mapgenie/itens.json (fora do git) + data/pontos.json e grava data/itens-en.json.
import { readFile, writeFile } from "node:fs/promises";
import { corrigirNome } from "./correcoes-veiculos.mjs";

const raiz = new URL("../", import.meta.url);
const ler = async (p) => JSON.parse(await readFile(new URL(p, raiz), "utf8"));
const itens = await ler("data/mapgenie/itens.json");
const pontos = await ler("data/pontos.json");
const porId = new Map(itens.map((i) => [i.id, i]));
// correções de nome/local das armas únicas (data/armas-variantes.json); o slug continua vindo do título original
const corrEn = new Map((await ler("data/armas-variantes.json")).variantes.filter((v) => v.mg).map((v) => [v.mg, v]));

/** Categorias sem página própria: itens repetidos sem texto (ex.: 350 caixas eletrônicos) */
export const SEM_PAGINA = new Set(["caixas-eletronicos"]);

const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const ORDEM = ["Collection", "Towable", "Challenge", "Par Time", "Security", "Take Value", "Features", "Race Number", "Buy In", "Rental Car", "Vehicle Rental", "Rating", "Max Payout", "Reward", "Laps", "Racers", "Medals", "Cost", "Class", "Parking Spots", "Book", "Treasure", "Treasures", "Vehicle", "Waiver", "Track Marshal", "Time to beat", "Specialty", "Access", "Tracker", "Sell Value", "Cost to Register", "Price", "Type", "Era", "Body Condition", "Seats", "Storage", "Specialist"];
const lista = (v) => (v.startsWith("- ") ? v.slice(2).split(/\s+-\s+/).join(" · ") : v);

const saida = {};
const usados = new Map();
// o lugar só entra no slug quando o nome se repete (ex.: "Bang For Your Buck")
const contagem = new Map();
for (const p of pontos) if (porId.has(p.id)) contagem.set(porId.get(p.id).titulo.trim(), (contagem.get(porId.get(p.id).titulo.trim()) ?? 0) + 1);
for (const p of pontos) {
  if (p.fonte !== "mapgenie" || SEM_PAGINA.has(p.categoria)) continue;
  const it = porId.get(p.id);
  if (!it) continue;
  const nome = it.titulo.trim();
  const base = slugify(contagem.get(nome) > 1 && p.area ? `${nome} ${p.area}` : nome);
  const n = (usados.get(base) ?? 0) + 1;
  usados.set(base, n);
  const v = corrEn.get(p.id);
  saida[p.id] = {
    slug: n === 1 ? base : `${base}-${n}`,
    nome: corrigirNome(v?.nomeMapaEn ?? nome), // slug acima segue o nome original (links estáveis)
    onde: corrigirNome(v?.ondeMapaEn ?? (it.campos.Location?.trim() || it.texto?.trim() || null)),
    ficha: ORDEM.filter((k, i) => ORDEM.indexOf(k) === i && it.campos[k]).map((k) => [k, lista(it.campos[k])]),
  };
}
await writeFile(new URL("data/itens-en.json", raiz), JSON.stringify(saida));
console.log(`${Object.keys(saida).length} itens em inglês`);
