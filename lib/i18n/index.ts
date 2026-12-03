// Junta os dicionários de cada parte da tela do mapa.
// Formato: { "frase em português": { en: "...", es: "..." } }
export type Dicionario = Record<string, { en: string; es: string }>;
import { MAPA } from "./mapa";
import { PAINEL } from "./painel";
import { CARTOES } from "./cartoes";
import { DADOS } from "./dados";

export const DICIONARIO: Dicionario = { ...DADOS, ...CARTOES, ...PAINEL, ...MAPA };
