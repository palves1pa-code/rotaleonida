"use client";
/** Linha de tipos dentro da categoria (Calça, Short, Saia…), do mais comum ao menos comum, com rolagem lateral */
export function FiltroTipos({ tipos, atual, onChange }: { tipos: [string, number][]; atual: string; onChange(t: string): void }) {
  if (tipos.length < 2) return null;
  return (
    <div className="filtro-tipos" role="group" aria-label="Tipo de peça">
      <button className="chip chip-mini" aria-pressed={!atual} onClick={() => onChange("")}>
        Todos os tipos
      </button>
      {tipos.map(([t, n]) => (
        <button key={t} className="chip chip-mini" aria-pressed={atual === t} onClick={() => onChange(t)}>
          {t} <span className="chip-conta">{n}</span>
        </button>
      ))}
    </div>
  );
}

/** Conta os tipos de uma lista, do mais comum ao menos comum */
export function contarTipos(tipos: string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const t of tipos) m.set(t, (m.get(t) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
}
