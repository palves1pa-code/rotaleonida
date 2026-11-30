export const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export const formatarNumero = (n: number) => n.toLocaleString("pt-BR");
