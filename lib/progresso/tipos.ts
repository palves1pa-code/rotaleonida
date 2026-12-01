/**
 * Onde o progresso do jogador fica guardado.
 * Fase 1: LocalStorageProgresso. Fase 2: SupabaseProgresso (mesma interface),
 * com mesclagem do localStorage na primeira entrada com o Google.
 */
export interface ProgressoStore {
  /** IDs dos pontos marcados como achados */
  ler(): ReadonlySet<string>;
  definir(id: string, achado: boolean): void;
  limpar(): void;
  /** Troca todo o conteúdo (usado pela sincronização com a nuvem) */
  substituir(ids: Iterable<string>): void;
  /** Avisa quando o progresso muda (inclusive em outra aba) */
  assinar(fn: () => void): () => void;
}
