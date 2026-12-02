// Versão dos dados em /data: muda a cada publicação (definida em next.config.ts), para o navegador
// nunca usar um arquivo velho do cache.
export const VERSAO_DADOS = process.env.NEXT_PUBLIC_VERSAO_DADOS ?? "dev";
export const urlDados = (arquivo: string) => `/data/${arquivo}?v=${VERSAO_DADOS}`;
