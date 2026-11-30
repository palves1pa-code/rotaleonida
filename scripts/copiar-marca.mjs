// Copia os ativos de /brand (fonte única da identidade) para public/marca, onde o site os serve.
// Roda antes do build e do dev. public/marca não vai para o git.
import { cp, mkdir, rm } from "node:fs/promises";

const raiz = new URL("../", import.meta.url);
const destino = new URL("public/marca/", raiz);
await rm(destino, { recursive: true, force: true });
await mkdir(destino, { recursive: true });
for (const pasta of ["icon", "logo", "markers", "social"]) {
  await cp(new URL(`brand/${pasta}/`, raiz), new URL(`${pasta}/`, destino), { recursive: true });
}
// Navegadores pedem /favicon.ico na raiz por padrão
await cp(new URL("brand/icon/favicon.ico", raiz), new URL("public/favicon.ico", raiz));
console.log("marca copiada para public/marca");
