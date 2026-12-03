export const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

// Formato dos números segue o idioma da tela do mapa (definido por useIdioma; no servidor, sempre pt-BR)
let localeNumeros = "pt-BR";
export const definirLocaleNumeros = (l: string) => {
  localeNumeros = l;
};
export const formatarNumero = (n: number) => n.toLocaleString(localeNumeros);
export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
