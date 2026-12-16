"use client";
// "Antes de começar esta missão…": quando o jogador marca uma missão principal e a próxima tem
// algo que se perde de vez (perdíveis da missão, ou o ponto sem retorno do capítulo), avisa na hora,
// antes de ele seguir a história. Cada aviso aparece uma vez por missão (pode ser reaberto no painel).
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { proximaMissao, type DadosMissoes, type Missao } from "@/lib/missoes-cliente";
import { evento } from "@/lib/eventos";
import { useIdioma, useT } from "@/lib/idioma";

const CHAVE = "rotaleonida:avisos-missao:v1";

function vistos(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(CHAVE) ?? "[]"));
  } catch {
    return new Set();
  }
}
function marcarVisto(id: string) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify([...vistos().add(id)]));
  } catch {}
}

export interface ItemAviso {
  chave: string;
  texto: string;
  sub?: string;
}

/** O que o jogador perde de vez se começar a missão `m` sem fazer antes */
export function avisosDaMissao(m: Missao, dados: DadosMissoes, achados: ReadonlySet<string>, t: ReturnType<typeof useT>): ItemAviso[] {
  const itens: ItemAviso[] = (m.perdiveis ?? []).map((p) => ({ chave: `m:${p.texto}`, texto: t(p.texto), sub: t("durante esta missão") }));
  const cap = dados.capitulos.find((c) => c.pontoSemRetorno === m.id);
  if (cap) {
    for (const p of cap.perdiveis ?? []) itens.push({ chave: `c:${p.texto}`, texto: t(p.texto), sub: t("some quando esta missão começar") });
    for (const s of dados.secundarias)
      if (s.capitulo === cap.numero && s.perdivel && !achados.has(s.id))
        itens.push({ chave: `s:${s.id}`, texto: t(s.titulo), sub: t("missão opcional que some depois desta") });
  }
  return itens;
}

export function AvisoAntesDaMissao({ dados, achados }: { dados: DadosMissoes | null; achados: ReadonlySet<string> }) {
  const t = useT();
  const idioma = useIdioma();
  const proxima = useMemo(() => (dados ? proximaMissao(dados.principais, achados) : null), [dados, achados]);
  const anterior = useRef<string | null | undefined>(undefined);
  const [aberta, setAberta] = useState<Missao | null>(null);

  useEffect(() => {
    if (!dados) return;
    const id = proxima?.id ?? null;
    // 1ª leitura (abrir o site): só guarda; o aviso vem quando o jogador avança na história
    if (anterior.current === undefined) {
      anterior.current = id;
      return;
    }
    if (id === anterior.current) return;
    anterior.current = id;
    if (!proxima || vistos().has(proxima.id)) return;
    if (avisosDaMissao(proxima, dados, achados, t).length === 0) return;
    setAberta(proxima);
    evento("aviso_missao_mostrado", { missao: proxima.id });
  }, [proxima, dados, achados, t]);

  useEffect(() => {
    if (!aberta) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  });

  if (!aberta || !dados) return null;
  const itens = avisosDaMissao(aberta, dados, achados, t);
  const titulo = idioma === "pt" ? aberta.titulo : aberta.original;
  function fechar() {
    if (aberta) marcarVisto(aberta.id);
    setAberta(null);
  }

  return (
    <div className="passe-fundo convite-fundo" role="dialog" aria-modal="true" aria-labelledby="aviso-missao-titulo" onClick={fechar}>
      <div className="passe-caixa convite-caixa aviso-missao" onClick={(e) => e.stopPropagation()}>
        <button className="icone-btn passe-fechar convite-fechar" onClick={fechar} aria-label={t("Fechar")}>
          <X size={20} />
        </button>
        <div className="convite-corpo">
          <span className="passe-selo convite-selo aviso-missao__selo">
            <AlertTriangle size={14} aria-hidden /> {t("Antes de começar")}
          </span>
          <h2 id="aviso-missao-titulo">{t("Próxima missão: {m}", { m: titulo })}</h2>
          <p className="passe-sub">{t("Faça isto antes, senão perde de vez:")}</p>
          <ul className="lista-perdiveis">
            {itens.map((i) => (
              <li key={i.chave}>
                {i.texto}
                {i.sub && <small> · {i.sub}</small>}
              </li>
            ))}
          </ul>
          <button className="btn btn-principal" onClick={fechar} autoFocus>
            {t("Entendi")}
          </button>
        </div>
      </div>
    </div>
  );
}
