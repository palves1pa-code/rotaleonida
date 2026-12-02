"use client";
// Catálogo com busca e filtros. Os dados vêm de /data/pecas.json (o mesmo arquivo do mapa).
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useAchados } from "@/lib/progresso";
import { formatarNumero, normalizar } from "@/lib/texto";
import { urlDados } from "@/lib/versao";
import { CartaoPeca } from "./CartaoPeca";
import { FiltroTipos, contarTipos } from "./FiltroTipos";

type Bruta = [string, string | null, "J" | "L" | null, string, string | null, number | null, string | null];
interface GrupoMin {
  tag: string;
  slug: string;
  nome: string;
}
const POR_VEZ = 60;
const PERSONAGEM = { J: "Jason", L: "Lucia" } as const;

export function CatalogoRoupas({ grupos }: { grupos: GrupoMin[] }) {
  const [pecas, setPecas] = useState<Bruta[] | null>(null);
  const [busca, setBusca] = useState("");
  const [grupo, setGrupoBruto] = useState("");
  const [tipo, setTipo] = useState("");
  const setGrupo = (g: string) => {
    setGrupoBruto(g);
    setTipo("");
  };
  const [quem, setQuem] = useState<"" | "J" | "L">("");
  const [ordem, setOrdem] = useState<"nome" | "barato" | "caro">("nome");
  const [so, setSo] = useState<"" | "tenho" | "falta">("");
  const [limite, setLimite] = useState(POR_VEZ);
  const achados = useAchados();
  const porTag = useMemo(() => new Map(grupos.map((g) => [g.tag, g])), [grupos]);

  useEffect(() => {
    fetch(urlDados("pecas.json"))
      .then((r) => r.json())
      .then((d) => setPecas(d.pecas))
      .catch(() => setPecas([]));
  }, []);
  useEffect(() => setLimite(POR_VEZ), [busca, grupo, tipo, quem, ordem, so]);

  const lista = useMemo(() => {
    if (!pecas) return [];
    const t = normalizar(busca);
    return pecas
      .filter((p) => {
        if (grupo && porTag.get(p[6] ?? "Other")?.slug !== grupo) return false;
        if (tipo && (p[1] ?? "Item") !== tipo) return false;
        if (quem && p[2] && p[2] !== quem) return false;
        if (so) {
          const tem = achados.has(`peca:${p[3]}`);
          if ((so === "tenho") !== tem) return false;
        }
        return !t || normalizar(`${p[0]} ${p[1] ?? ""}`).includes(t);
      })
      .sort((a, b) =>
        ordem === "nome"
          ? a[0].localeCompare(b[0], "pt-BR")
          : (a[5] == null ? 1 : 0) - (b[5] == null ? 1 : 0) || (ordem === "barato" ? 1 : -1) * ((a[5] ?? 0) - (b[5] ?? 0)) || a[0].localeCompare(b[0], "pt-BR"),
      );
  }, [pecas, busca, grupo, tipo, quem, ordem, so, achados, porTag]);
  const tipos = useMemo(
    () =>
      pecas && grupo
        ? contarTipos(pecas.filter((p) => porTag.get(p[6] ?? "Other")?.slug === grupo && (!quem || !p[2] || p[2] === quem)).map((p) => p[1] ?? "Item"))
        : [],
    [pecas, grupo, quem, porTag],
  );

  const chip = <T extends string>(atual: T, set: (v: T) => void, opcoes: readonly (readonly [T, string])[]) =>
    opcoes.map(([v, nome]) => (
      <button key={v} className="chip chip-mini" aria-pressed={atual === v} onClick={() => set(v)}>
        {nome}
      </button>
    ));

  return (
    <section className="catalogo-roupas" aria-label="Catálogo de peças">
      <label className="busca">
        <Search size={18} aria-hidden />
        <input type="search" placeholder="Buscar peça, tipo ou cor…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar peça" />
      </label>
      <div className="filtros">{chip(grupo, setGrupo, [["", "Tudo"], ...grupos.map((g) => [g.slug, g.nome] as const)])}</div>
      <FiltroTipos tipos={tipos} atual={tipo} onChange={setTipo} />
      <div className="filtros">
        {chip(quem, setQuem, [["", "Jason e Lucia"], ["J", "Jason"], ["L", "Lucia"]] as const)}
        <span className="filtros-sep" aria-hidden />
        {chip(so, setSo, [["", "Todas"], ["falta", "Faltam"], ["tenho", "Tenho"]] as const)}
        <span className="filtros-sep" aria-hidden />
        {chip(ordem, setOrdem, [["nome", "A–Z"], ["barato", "Mais baratas"], ["caro", "Mais caras"]] as const)}
      </div>
      {!pecas ? (
        <p className="dica">Carregando…</p>
      ) : (
        <>
          <p className="dica" aria-live="polite">
            {formatarNumero(lista.length)} {lista.length === 1 ? "peça" : "peças"}
          </p>
          <div className="grade-pecas">
            {lista.slice(0, limite).map((p) => {
              const g = porTag.get(p[6] ?? "Other");
              return (
                <CartaoPeca
                  key={p[3]}
                  p={{
                    nome: p[0],
                    tipo: p[1] ?? "Item",
                    personagem: p[2] ? PERSONAGEM[p[2]] : null,
                    foto: p[4],
                    preco: p[5],
                    href: `/roupas/${g?.slug ?? "outros"}/${p[3]}`,
                  }}
                />
              );
            })}
          </div>
          {lista.length > limite && (
            <button className="btn btn-mais" onClick={() => setLimite((n) => n + POR_VEZ)}>
              Mostrar mais ({formatarNumero(lista.length - limite)})
            </button>
          )}
          {!lista.length && <p className="dica">Nada encontrado com esses filtros.</p>}
        </>
      )}
    </section>
  );
}
