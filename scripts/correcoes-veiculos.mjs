// Correções de grafia de nomes de veículos herdadas das fontes (conferidas na GTA Wiki e na GTABase).
// Só o texto exibido muda: os slugs continuam sendo gerados a partir do nome original, para que
// links antigos (/?p=slug, /onde-fica/slug, /en/...) sigam funcionando.
export const CORRECOES_NOMES = [
  [/\bNightlight Schafer\b/g, "Nightlight Schafter"],
  [/\bShutzen\b/g, "Schutzen"],
  [/\bRunner '82\b/g, "Ruiner '82"],
  [/\bGrandforma\b/g, "Granforma"],
  [/\bCarbos RS\b/g, "Carbon RS"],
];

/** Aplica as correções a um nome ou texto (null passa direto). */
export const corrigirNome = (s) => (typeof s === "string" ? CORRECOES_NOMES.reduce((t, [re, novo]) => t.replace(re, novo), s) : s);
