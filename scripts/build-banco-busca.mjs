// Gera public/data/banco-busca.json: nomes do banco de veículos e armas para a busca do mapa
// (a busca do mapa só acha locais; muitos veículos e armas não têm local). Rodar: node scripts/build-banco-busca.mjs
import { readFileSync, writeFileSync } from "fs";
const TIPO = {
  pistolas: "Pistola", revolveres: "Revólver", espingardas: "Espingarda", submetralhadoras: "Submetralhadora",
  "fuzis-assalto": "Fuzil de assalto", "fuzis-taticos": "Fuzil tático", "fuzis-precisao": "Fuzil de precisão",
  metralhadoras: "Metralhadora", lancadores: "Lançador", arremessaveis: "Arremessável", "corpo-a-corpo": "Corpo a corpo",
};
const v = JSON.parse(readFileSync("data/veiculos.json", "utf8")).veiculos;
const a = JSON.parse(readFileSync("data/armas.json", "utf8")).armas.filter((x) => x.status !== "a-confirmar");
const linhas = [
  ...v.map((x) => ["v", x.id, x.nome, x.classe ?? ""]),
  ...a.map((x) => ["a", x.id, x.nome, TIPO[x.tipo] ?? x.tipo, ...(x.original && x.original !== x.nome ? [x.original] : [])]),
];
writeFileSync("public/data/banco-busca.json", JSON.stringify(linhas));
console.log(linhas.length, "itens");
