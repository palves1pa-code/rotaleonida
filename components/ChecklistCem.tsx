"use client";
// Checklist dos 100%: progresso por categoria de coleção/atividade, contado dos pontos marcados no mapa.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { CATEGORIA_POR_ID, GRUPO_POR_ID } from "@/lib/categorias";
import { decodificar, type PontoCliente } from "@/lib/pontos-cliente";
import { useAchados } from "@/lib/progresso";
import { useQuando } from "@/lib/progresso/quando";
import { tituloPonto } from "@/lib/pontos-cliente";
import { urlDados } from "@/lib/versao";
import type { CategoriaId } from "@/lib/tipos";

const BLOCOS: [string, CategoriaId[]][] = [
  ["Colecionáveis", ["cartas", "meteoritos", "flamingos", "dobroes", "tesouro", "visuais-unicos", "leituras", "playlists", "murais", "meditacao", "easter-eggs"]],
  ["Veículos e armas", ["veiculos-raros", "veiculos-randy", "veiculos-moses", "carros-wyman", "armas-unicas"]],
  ["Saltos e acrobacias", ["saltos", "sob-pontes", "voo-faca", "base-jump"]],
  ["Dinheiro e crime", ["lojas-assalto", "cofres", "laboratorios", "bancos", "joalherias"]],
  ["Atividades", ["corridas", "drones", "esportes", "pesca", "estandes-tiro", "golfe"]],
];

export function ChecklistCem() {
  const achados = useAchados();
  const quando = useQuando();
  const [pontos, setPontos] = useState<PontoCliente[] | null>(null);
  useEffect(() => {
    fetch(urlDados("pontos.min.json"))
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => setPontos(decodificar(j)))
      .catch(() => setPontos([]));
  }, []);

  const contagem = useMemo(() => {
    const m = new Map<CategoriaId, { total: number; feitos: number }>();
    for (const p of pontos ?? []) {
      const c = m.get(p.categoria) ?? { total: 0, feitos: 0 };
      c.total++;
      if (achados.has(p.id)) c.feitos++;
      m.set(p.categoria, c);
    }
    return m;
  }, [pontos, achados]);

  if (!pontos) return <p className="dica">Carregando seu progresso…</p>;
  const todas = BLOCOS.flatMap(([, ids]) => ids).map((id) => contagem.get(id) ?? { total: 0, feitos: 0 });
  const total = todas.reduce((s, c) => s + c.total, 0);
  const feitos = todas.reduce((s, c) => s + c.feitos, 0);
  const completas = todas.filter((c) => c.total && c.feitos === c.total).length;

  return (
    <section className="checklist-cem" aria-label="Checklist dos 100%">
      <div className="progresso">
        <div className="progresso-barra">
          <span style={{ width: `${total ? (feitos / total) * 100 : 0}%` }} />
        </div>
        <small>
          {feitos.toLocaleString("pt-BR")} de {total.toLocaleString("pt-BR")} itens marcados no mapa ({total ? Math.floor((feitos / total) * 100) : 0}%) ·{" "}
          {completas} de {todas.filter((c) => c.total).length} categorias completas
        </small>
      </div>
      {BLOCOS.map(([titulo, ids]) => (
        <div key={titulo} className="checklist-cem__bloco">
          <h3>{titulo}</h3>
          <ul>
            {ids
              .filter((id) => contagem.get(id)?.total)
              .map((id) => {
                const c = contagem.get(id)!;
                const pct = (c.feitos / c.total) * 100;
                const cor = GRUPO_POR_ID[CATEGORIA_POR_ID[id]?.grupo]?.cor;
                return (
                  <li key={id} className={c.feitos === c.total ? "completa" : ""}>
                    <span className="checklist-cem__nome">{CATEGORIA_POR_ID[id]?.nome ?? id}</span>
                    <span className="checklist-cem__barra" aria-hidden>
                      <span style={{ width: `${pct}%`, background: cor }} />
                    </span>
                    <span className="checklist-cem__num">
                      {c.feitos}/{c.total}
                    </span>
                    <Link href={`/?categoria=${id}`} prefetch={false} className="icone-btn" aria-label={`Ver ${CATEGORIA_POR_ID[id]?.nome} no mapa`}>
                      <MapPin size={16} />
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
      <UltimosAchados pontos={pontos} quando={quando} achados={achados} />
      <p className="aviso-dados">
        Conta o que está no nosso mapa, não o menu do jogo: o 100% do jogo pede só uma parte de algumas coleções e inclui coisas
        que não ficam no mapa (missões, desafios). Marque os itens no mapa e eles aparecem aqui.
      </p>
    </section>
  );
}

const dataHora = (t: number) =>
  new Date(t).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

/** Histórico: o que foi marcado por último, com dia e hora */
function UltimosAchados({ pontos, quando, achados }: { pontos: PontoCliente[]; quando: Record<string, number>; achados: ReadonlySet<string> }) {
  const [todos, setTodos] = useState(false);
  const porId = useMemo(() => new Map(pontos.map((p) => [p.id, p])), [pontos]);
  const lista = Object.entries(quando)
    .filter(([id]) => achados.has(id) && porId.has(id))
    .sort((a, b) => b[1] - a[1]);
  return (
    <div className="checklist-cem__bloco ultimos-achados">
      <h3>Seus últimos achados</h3>
      {lista.length === 0 ? (
        <p className="dica">Quando você marcar um item no mapa, ele aparece aqui com o dia e a hora.</p>
      ) : (
        <>
          <ul>
            {lista.slice(0, todos ? 200 : 15).map(([id, t]) => {
              const p = porId.get(id)!;
              return (
                <li key={id}>
                  <Link href={`/?p=${p.slug}`} prefetch={false}>
                    {tituloPonto(p)}
                  </Link>
                  <small>
                    {CATEGORIA_POR_ID[p.categoria]?.singular} · {dataHora(t)}
                  </small>
                </li>
              );
            })}
          </ul>
          {lista.length > 15 && !todos && (
            <button className="chip chip-mini" onClick={() => setTodos(true)}>
              Ver todos ({lista.length})
            </button>
          )}
        </>
      )}
    </div>
  );
}
