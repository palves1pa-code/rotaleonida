"use client";
// Planejador de sessão: "tenho X minutos, o que eu faço?". Junta a história (próximas missões, sem spoiler),
// o que se perde de vez antes delas e os itens que faltam perto de onde a história leva.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Clock, Lock, MapPin, Route } from "lucide-react";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { decodificar, tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { emOrdem, useSemSpoiler, type DadosMissoes, type Missao } from "@/lib/missoes-cliente";
import { useAchados } from "@/lib/progresso";
import { estimarRota, textoMin } from "@/lib/rotas";
import { urlDados } from "@/lib/versao";
import { evento } from "@/lib/eventos";
import { useT } from "@/lib/idioma";
import { avisosDaMissao } from "@/components/painel/AvisoAntesDaMissao";
import type { CategoriaId } from "@/lib/tipos";

/** Média que usamos por missão principal: não há duração oficial, é só para dividir o tempo */
const MIN_POR_MISSAO = 20;
const TEMPOS = [30, 60, 120, 180];
const INTERESSES: { id: string; nome: string; categorias: CategoriaId[] }[] = [
  { id: "colecionaveis", nome: "Colecionáveis", categorias: ["cartas", "meteoritos", "flamingos", "dobroes", "tesouro", "visuais-unicos", "leituras", "playlists", "murais", "meditacao"] },
  { id: "dinheiro", nome: "Dinheiro", categorias: ["lojas-assalto", "cofres"] },
  { id: "acrobacias", nome: "Saltos e acrobacias", categorias: ["saltos", "sob-pontes", "voo-faca", "base-jump"] },
  { id: "veiculos", nome: "Veículos raros", categorias: ["veiculos-raros"] },
];
/** Sem local de missão: começa por Vice City (onde a maioria joga) */
const CENTRO_PADRAO: [number, number] = [0, 0];

export function PlanejadorSessao() {
  const t = useT();
  const achados = useAchados();
  const semSpoiler = useSemSpoiler();
  const [missoes, setMissoes] = useState<DadosMissoes | null>(null);
  const [pontos, setPontos] = useState<PontoCliente[] | null>(null);
  const [tempo, setTempo] = useState(60);
  const [historia, setHistoria] = useState(true);
  const [interesses, setInteresses] = useState<Set<string>>(new Set(["colecionaveis"]));
  const [revelar, setRevelar] = useState(false);

  useEffect(() => {
    fetch(urlDados("missoes.json")).then((r) => r.json()).then(setMissoes).catch(() => setMissoes(null));
    fetch(urlDados("pontos.min.json")).then((r) => r.json()).then((j) => setPontos(decodificar(j))).catch(() => setPontos([]));
  }, []);

  const plano = useMemo(() => {
    if (!missoes || !pontos) return null;
    let resta = tempo;
    // 1) História: próximas missões principais que cabem no tempo (no máximo 3)
    const proximas: Missao[] = [];
    if (historia) {
      // com itens escolhidos, a história fica com até 2/3 do tempo (sempre pelo menos 1 missão)
      const maxMissoes = Math.min(3, Math.max(1, Math.floor((interesses.size ? tempo * (2 / 3) : tempo) / MIN_POR_MISSAO)));
      const ordem = emOrdem(missoes.principais);
      let ultima = -1;
      ordem.forEach((m, i) => achados.has(m.id) && (ultima = i));
      for (const m of ordem.slice(ultima + 1)) {
        if (achados.has(m.id)) continue;
        if (proximas.length >= maxMissoes || resta < MIN_POR_MISSAO) break;
        proximas.push(m);
        resta -= MIN_POR_MISSAO;
      }
    }
    // 2) Onde a sessão acontece: local da 1ª missão, ou a média dos itens que faltam
    const local = proximas.flatMap((m) => m.locais)[0]?.lngLat;
    const cats = new Set(INTERESSES.filter((i) => interesses.has(i.id)).flatMap((i) => i.categorias));
    const faltam = pontos.filter((p) => cats.has(p.categoria) && !achados.has(p.id));
    const centro: [number, number] =
      local ?? (faltam.length ? [faltam.reduce((s, p) => s + p.lngLat[0], 0) / faltam.length, faltam.reduce((s, p) => s + p.lngLat[1], 0) / faltam.length] : CENTRO_PADRAO);
    // 3) Itens perto do centro, adicionados enquanto a rota couber no tempo que sobrou
    const perto = faltam
      .map((p) => ({ p, d: Math.hypot(p.lngLat[0] - centro[0], p.lngLat[1] - centro[1]) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 60)
      .map((x) => x.p);
    let itens: PontoCliente[] = [];
    let rota = { ordem: [] as PontoCliente[], min: 0, km: 0 };
    for (const p of perto) {
      const teste = estimarRota([...itens, p], centro);
      if (teste.min > resta) break;
      itens = [...itens, p];
      rota = teste;
    }
    return { proximas, rota, sobra: Math.max(0, resta - rota.min), semItens: cats.size > 0 && faltam.length === 0 };
  }, [missoes, pontos, tempo, historia, interesses, achados]);

  if (!missoes || !pontos || !plano) return <p className="dica">Carregando seu progresso…</p>;

  const hrefRota =
    plano.rota.ordem.length >= 2
      ? `/?rota=${plano.rota.ordem.map((p) => p.slug).join(",")}&titulo=${encodeURIComponent(`Sessão de ${textoMin(tempo)}`)}`
      : plano.rota.ordem.length === 1
        ? `/?p=${plano.rota.ordem[0].slug}`
        : null;
  const alternar = (id: string) => {
    const n = new Set(interesses);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setInteresses(n);
  };

  return (
    <section className="sessao">
      <div className="sessao__perguntas">
        <div role="group" aria-label="Quanto tempo você tem?">
          <span className="sessao__rotulo">
            <Clock size={14} aria-hidden /> Quanto tempo você tem?
          </span>
          {TEMPOS.map((m) => (
            <button key={m} className={`chip ${tempo === m ? "ativo" : ""}`} aria-pressed={tempo === m} onClick={() => setTempo(m)}>
              {textoMin(m)}
            </button>
          ))}
        </div>
        <div role="group" aria-label="O que você quer fazer?">
          <span className="sessao__rotulo">O que você quer fazer?</span>
          <button className={`chip ${historia ? "ativo" : ""}`} aria-pressed={historia} onClick={() => setHistoria(!historia)}>
            História
          </button>
          {INTERESSES.map((i) => (
            <button key={i.id} className={`chip ${interesses.has(i.id) ? "ativo" : ""}`} aria-pressed={interesses.has(i.id)} onClick={() => alternar(i.id)}>
              {i.nome}
            </button>
          ))}
        </div>
      </div>

      <ol className="sessao__plano">
        {plano.proximas.map((m, k) => {
          const oculta = semSpoiler && k > 0 && !revelar;
          const avisos = avisosDaMissao(m, missoes, achados, t);
          return (
            <li key={m.id} className="sessao__passo">
              <span className="sessao__tempo">≈{MIN_POR_MISSAO} min</span>
              <div>
                <strong>{oculta ? `Missão seguinte ${k + 1}` : `Missão: ${m.titulo}`}</strong>
                {oculta ? (
                  <button className="spoiler" onClick={() => setRevelar(true)}>
                    <Lock size={13} aria-hidden /> Ver nome (spoiler)
                  </button>
                ) : (
                  m.locais[0] && (
                    <small>
                      <MapPin size={12} aria-hidden /> {m.locais[0].nome}
                    </small>
                  )
                )}
                {avisos.length > 0 && (
                  <div className="sessao__aviso">
                    <AlertTriangle size={14} aria-hidden /> Antes de começar, senão perde de vez:
                    <ul>
                      {avisos.map((a) => (
                        <li key={a.chave}>{a.texto}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </li>
          );
        })}
        {plano.rota.ordem.length > 0 && (
          <li className="sessao__passo">
            <span className="sessao__tempo">≈{textoMin(plano.rota.min)}</span>
            <div>
              <strong>
                {plano.rota.ordem.length} {plano.rota.ordem.length === 1 ? "item que falta" : "itens que faltam"}
                {plano.proximas.length ? " perto da missão" : " perto um do outro"}
              </strong>
              <ul className="sessao__itens">
                {plano.rota.ordem.slice(0, 12).map((p) => (
                  <li key={p.id}>
                    <Link href={`/?p=${p.slug}`} prefetch={false}>
                      {tituloPonto(p)}
                    </Link>{" "}
                    <small>{CATEGORIA_POR_ID[p.categoria]?.singular}</small>
                  </li>
                ))}
                {plano.rota.ordem.length > 12 && <li>+ {plano.rota.ordem.length - 12}</li>}
              </ul>
              {hrefRota && (
                <Link className="btn btn-principal" href={hrefRota} prefetch={false} onClick={() => evento("sessao_rota", { tempo, itens: plano.rota.ordem.length })}>
                  <Route size={16} aria-hidden /> Abrir a rota no mapa
                </Link>
              )}
            </div>
          </li>
        )}
      </ol>

      {plano.proximas.length === 0 && plano.rota.ordem.length === 0 && (
        <p className="dica">
          {plano.semItens ? "Você já marcou tudo o que escolheu. Escolha outra coisa acima." : "Escolha História ou algum tipo de item acima."}
        </p>
      )}
      {plano.sobra >= 10 && plano.rota.ordem.length > 0 && (
        <p className="dica">Sobram uns {textoMin(plano.sobra)}: escolha mais tipos de item para preencher.</p>
      )}
      <p className="aviso-dados">
        Os tempos são estimativas: contamos uns {MIN_POR_MISSAO} minutos por missão (o jogo não informa a duração) e, nos itens,
        a distância em linha reta a uns 90 km/h mais 1,5 minuto por item. O plano usa o que você marcou no mapa e na aba História.
      </p>
    </section>
  );
}
