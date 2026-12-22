"use client";

import { urlDados } from "@/lib/versao";
import { useOutfit } from "@/lib/outfit";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Calculator, Camera, Crown, Egg, Layers, Watch, KeyRound, Crosshair, Shirt, Wrench, Bookmark, BookOpen, Skull, ChevronRight, ChevronUp, ChevronDown, Route, Download, Info, Lightbulb, LightbulbOff, Map as IconeMapa, MapPinPlus, Search, SlidersHorizontal, Smartphone, Star, X, Globe2, EyeOff, Eye, MapPinned, MessageSquarePlus, ListChecks } from "lucide-react";
import { pinos as pinosStore, usePinos } from "@/lib/pinos";
import { registrarServiceWorker, useInstalarApp, useMapaOffline, useTelaLigada } from "@/lib/offline";
import { CATEGORIAS, CATEGORIA_POR_ID } from "@/lib/categorias";
import { ordenarRota } from "@/lib/rotas";
import roteiros from "@/data/roteiros.json";
import { AtalhoCarrosFilme, AtalhoLooksFilme } from "./painel/AtalhosFilme";
import dadosArmas from "@/data/armas.json";
import { capituloPeloProgresso, definirCapitulo, proximaMissao, TERMINEI, useCapitulo, useSemSpoiler, type DadosMissoes, type Missao } from "@/lib/missoes-cliente";
import { decodificar, localPonto, pontosSugeridos, tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { favoritos as favoritosStore, minhaRota as minhaRotaStore, progresso, useAchados, useFavoritos, useMinhaRota } from "@/lib/progresso";
import { AtalhoMinhaRota } from "@/components/painel/AtalhoMinhaRota";
import { BotaoTutorial } from "@/components/ajuda/BotaoTutorial";
import { SugerirLocal, type PedidoSugestao } from "@/components/SugerirLocal";
import { formatarNumero, normalizar } from "@/lib/texto";
import type { CategoriaId } from "@/lib/tipos";
import { AVISO_LEGAL, CREDITO_MAPA } from "@/lib/site";
import { MARCA } from "@/lib/marca";
import type { MapaHandle } from "./mapa/MapaLeonida";
import { LogoCabecalho } from "./marca/LogoCabecalho";
import { CartaoMissao } from "./CartaoMissao";
import { CartaoPino } from "./CartaoPino";
import { CartaoGangue, type Gangue } from "./CartaoGangue";
import { CartaoPonto } from "./CartaoPonto";
import { PainelCategorias } from "./painel/PainelCategorias";
import { PainelHistoria } from "./painel/PainelHistoria";
import { PlanoDeJogo } from "./painel/PlanoDeJogo";
import { ComeceAqui } from "./painel/ComeceAqui";
import { MotivosPasse } from "./painel/MotivosPasse";
import { BuscaBanco } from "./painel/BuscaBanco";
import { MetaDoDia } from "./painel/MetaDoDia";
import { MelhoresCarros } from "./painel/MelhoresCarros";
import { BotaoConta, ConviteConta } from "./BotaoConta";
import { IconeCategoria } from "./IconeCategoria";
import { GanharDinheiro } from "./painel/GanharDinheiro";
import { AtalhoColecao } from "./painel/AtalhoColecao";
import { agruparVisuais } from "@/lib/colecoes-cliente";
import { CartaoPasse, SeloPasse } from "./Paywall";
import { CartaoLiberado } from "./passe/Liberado";
import { AvisoAntesDaMissao } from "./painel/AvisoAntesDaMissao";
import { PINOS_GRATIS, passe, useBloqueado } from "@/lib/passe";
import { evento } from "@/lib/eventos";
import { intencoesDaBusca, respostaFaq } from "@/lib/intencoes";
import { useIdioma, useT } from "@/lib/idioma";
import { SeletorIdioma } from "./SeletorIdioma";

const MapaLeonida = dynamic(() => import("./mapa/MapaLeonida").then((m) => m.MapaLeonida), {
  ssr: false,
  loading: () => <Carregando />,
});

function Carregando() {
  const t = useT();
  return <div className="mapa mapa-carregando">{t("Carregando Leonida…")}</div>;
}

type Modo = "todos" | "achados" | "faltam" | "favoritos";
const MODOS: { id: Modo; nome: string }[] = [
  { id: "todos", nome: "Todos" },
  { id: "achados", nome: "Achados" },
  { id: "faltam", nome: "Faltam" },
  { id: "favoritos", nome: "Favoritos" },
];
const TODAS = new Set(CATEGORIAS.map((c) => c.id));
const PADRAO = new Set(CATEGORIAS.filter((c) => !c.ocultaPorPadrao).map((c) => c.id));
const CHAVE_FILTROS = "rotaleonida:filtros:v2";
type Aba = "mapa" | "rotas" | "real" | "historia";
/** "Lugares de Leonida" (prédios, casas, natureza...) é curiosidade: só aparece na aba Vida real */
const GRUPO_CURIOSIDADE = "lugares";
const ehCuriosidade = (c: CategoriaId) => CATEGORIA_POR_ID[c]?.grupo === GRUPO_CURIOSIDADE;

export function AppMapa() {
  const [pontos, setPontos] = useState<PontoCliente[] | null>(null);
  const [erro, setErro] = useState(false);
  const [ativas, setAtivas] = useState<Set<CategoriaId>>(PADRAO);
  const [aba, setAba] = useState<Aba>("mapa");
  const [dadosMissoes, setDadosMissoes] = useState<DadosMissoes | null>(null);
  const [missaoId, setMissaoId] = useState<string | null>(null);
  const capitulo = useCapitulo();
  const tela = useTelaLigada();
  const offline = useMapaOffline();
  const bloqueado = useBloqueado();
  const app = useInstalarApp();
  const semSpoiler = useSemSpoiler();
  const t = useT();
  const idioma = useIdioma();
  const titulo = (p: PontoCliente) => tituloPonto(p, idioma);
  const [aviso, setAviso] = useState<string | null>(null);
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(t);
  }, [aviso]);
  useEffect(() => registrarServiceWorker(), []);
  const [modo, setModo] = useState<Modo>("todos");
  /** Condado escolhido no filtro (nome original, ex.: "Vice-Dale County"); null = todos */
  const [condado, setCondado] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [selId, setSelId] = useState<string | null>(null);
  const [painelAberto, setPainelAberto] = useState(false);
  const [compacto, setCompacto] = useState(false);
  // altura do topo fixo do painel: o trilho de grupos gruda logo abaixo dele
  const corpoRef = useRef<HTMLDivElement>(null);
  const fixoRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fixo = fixoRef.current;
    const corpo = corpoRef.current;
    if (!fixo || !corpo || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => corpo.style.setProperty("--menu-fixo-h", `${fixo.offsetHeight}px`));
    ro.observe(fixo);
    return () => ro.disconnect();
  }, []);
  const achados = useAchados();
  const favoritos = useFavoritos();
  const naMinhaRota = useMinhaRota();
  const listaPinos = usePinos();
  const [pinoId, setPinoId] = useState<string | null>(null);
  const [modoPino, setModoPino] = useState(false);
  const [modoSugestao, setModoSugestao] = useState(false);
  const [pedidoSugestao, setPedidoSugestao] = useState<PedidoSugestao | null>(null);
  // Pino de arma vindo do Arsenal (/arsenal -> /?marcar=arma:<id>)
  const [armaParaMarcar, setArmaParaMarcar] = useState<{ id: string; nome: string } | null>(null);
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("marcar");
    const id = m?.startsWith("arma:") ? m.slice(5) : null;
    const arma = id ? dadosArmas.armas.find((a) => a.id === id) : null;
    if (arma) {
      setArmaParaMarcar({ id: arma.id, nome: arma.nome });
      setModoPino(true);
      const url = new URL(window.location.href);
      url.searchParams.delete("marcar");
      window.history.replaceState(null, "", url);
    }
  }, []);
  const pinoAberto = pinoId ? listaPinos.find((p) => p.id === pinoId) ?? null : null;
  const [rota, setRota] = useState<{ titulo: string; ids: string[] } | null>(null);
  const pecasOutfit = useOutfit().pecas.length;
  const [mostrarGangues, setMostrarGangues] = useState(false);
  const [gangues, setGangues] = useState<Gangue[]>([]);
  const [gangueId, setGangueId] = useState<string | null>(null);
  const gangueAberta = gangueId ? gangues.find((g) => g.id === gangueId) ?? null : null;
  // abrir qualquer outro cartão fecha o da gangue
  useEffect(() => {
    if (selId || missaoId || pinoId) setGangueId(null);
  }, [selId, missaoId, pinoId]);
  useEffect(() => {
    if (!mostrarGangues || gangues.length) return;
    fetch(urlDados("gangues.json"))
      .then((r) => r.json())
      .then((fc: { features: { properties: Gangue }[] }) => {
        const vistos = new Map<string, Gangue>();
        fc.features.forEach((f) => vistos.set(f.properties.id, f.properties));
        setGangues([...vistos.values()]);
      })
      .catch(() => {});
  }, [mostrarGangues, gangues.length]);
  const mapa = useRef<MapaHandle>(null);
  const buscaAdiada = useDeferredValue(busca);

  // Carrega os pontos e lê ?p=slug / ?categoria=id da URL
  useEffect(() => {
    fetch(urlDados("pontos.min.json"))
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(async (json) => {
        const base = decodificar(json);
        setPontos(base);
        // locais sugeridos pela comunidade e aprovados (não trava o mapa se falhar)
        const sug = await fetch("/api/sugestoes")
          .then((r) => (r.ok ? r.json() : { locais: [] }))
          .catch(() => ({ locais: [] }));
        if (sug.locais?.length) setPontos([...base, ...pontosSugeridos(sug.locais)]);
      })
      .catch(() => setErro(true));
    fetch(urlDados("missoes.json"))
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setDadosMissoes)
      .catch(() => setDadosMissoes(null));
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_FILTROS) ?? "null");
      if (salvo?.modo) setModo(salvo.modo);
      if (typeof salvo?.condado === "string") setCondado(salvo.condado);
      if (Array.isArray(salvo?.ativas)) setAtivas(new Set(salvo.ativas.filter((c: CategoriaId) => TODAS.has(c))));
      if (salvo?.aba === "historia" || salvo?.aba === "real" || salvo?.aba === "rotas") setAba(salvo.aba);
    } catch {}
    const q = new URLSearchParams(window.location.search);
    const cat = q.get("categoria") as CategoriaId | null;
    if (cat && TODAS.has(cat)) setAtivas(new Set([cat]));
    const abaUrl = q.get("aba");
    if (abaUrl === "mapa" || abaUrl === "rotas" || abaUrl === "real" || abaUrl === "historia") {
      setAba(abaUrl);
      setPainelAberto(true);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_FILTROS, JSON.stringify({ modo, ativas: [...ativas], aba, condado }));
    } catch {}
  }, [modo, ativas, aba, condado]);

  const porId = useMemo(() => new Map((pontos ?? []).map((p) => [p.id, p])), [pontos]);
  const selecionado = selId ? porId.get(selId) ?? null : null;

  // Ponto vindo da URL (?p=slug) depois que os dados chegam
  useEffect(() => {
    if (!pontos) return;
    const q = new URLSearchParams(window.location.search);
    const centro = q.get("centro")?.split(",").map(Number);
    if (centro && centro.length >= 2 && centro.every(Number.isFinite)) {
      setTimeout(() => mapa.current?.voarParaCoord([centro[0], centro[1]], centro[2] ?? 4.5), 500);
    }
    const slug = q.get("p");
    const p = slug && pontos.find((x) => x.slug === slug);
    if (p) {
      setSelId(p.id);
      setTimeout(() => mapa.current?.voarPara(p), 400);
    }
  }, [pontos]);

  // Mantém ?p= na URL para compartilhar
  useEffect(() => {
    if (!pontos) return; // espera o ?p= inicial ser lido
    const url = new URL(window.location.href);
    if (selecionado) url.searchParams.set("p", selecionado.slug);
    else url.searchParams.delete("p");
    // uma categoria só no mapa: o link compartilhado abre o mapa já filtrado (?categoria=id)
    const unica = ativas.size === 1 ? [...ativas][0] : null;
    if (unica && !selecionado) url.searchParams.set("categoria", unica);
    else url.searchParams.delete("categoria");
    window.history.replaceState(null, "", url);
  }, [pontos, selecionado, ativas]);

  const termo = normalizar(buscaAdiada);
  // buscou algo estando em Rotas/História: volta para Lugares, onde aparecem os resultados
  useEffect(() => {
    if (termo) setAba((a) => (a === "rotas" || a === "historia" ? "mapa" : a));
  }, [termo]);
  // Condados com contagem (para os chips) e pontos do condado escolhido
  const condados = useMemo(() => {
    const n = new Map<string, number>();
    for (const p of pontos ?? []) if (p.condado) n.set(p.condado, (n.get(p.condado) ?? 0) + 1);
    return [...n].sort((a, b) => b[1] - a[1]);
  }, [pontos]);
  const pontosCondado = useMemo(
    () => (pontos && condado ? pontos.filter((p) => p.condado === condado) : pontos),
    [pontos, condado],
  );
  const filtrados = useMemo(() => {
    if (!pontosCondado) return [];
    const palavras = termo.split(/\s+/).filter(Boolean);
    return pontosCondado.filter(
      (p) =>
        (aba === "real"
          ? !!(p.realNome || p.fotoReal) || (ehCuriosidade(p.categoria) && ativas.has(p.categoria))
          : ativas.has(p.categoria) && !ehCuriosidade(p.categoria)) &&
        (modo === "todos" ||
          (modo === "favoritos" ? favoritos.has(p.id) : (modo === "achados") === achados.has(p.id))) &&
        palavras.every((w) => p.busca.includes(w)),
    );
  }, [pontosCondado, ativas, modo, achados, favoritos, termo, aba]);

  const resultados = useMemo(() => {
    if (!termo) return [];
    // Pontos com nome primeiro
    return [...filtrados].sort((a, b) => Number(!!b.nome) - Number(!!a.nome)).slice(0, 60);
  }, [filtrados, termo]);

  const contagem = useMemo(() => {
    const total: Record<string, number> = {};
    const feitos: Record<string, number> = {};
    for (const p of pontos ?? []) {
      total[p.categoria] = (total[p.categoria] ?? 0) + 1;
      if (achados.has(p.id)) feitos[p.categoria] = (feitos[p.categoria] ?? 0) + 1;
    }
    return { total, feitos };
  }, [pontos, achados]);

  const totalGeral = pontos?.length ?? 0;
  const totalAchados = pontos ? pontos.filter((p) => achados.has(p.id)).length : 0;

  const selecionar = useCallback(
    (id: string | null, voar = false) => {
      const p = id ? porId.get(id) : null;
      if (p?.categoria === "armas-unicas" && passe.barrar("lendarias")) return;
      setSelId(id);
      if (p && voar) {
        mapa.current?.voarPara(p);
        setPainelAberto(false);
      }
    },
    [porId],
  );

  // Ficha: posição na categoria, setas e "mais perto que falta"
  const naCategoria = useMemo(() => {
    if (!selecionado || !pontos) return null;
    const lista = pontos.filter((p) => p.categoria === selecionado.categoria);
    const i = lista.findIndex((p) => p.id === selecionado.id);
    let perto: PontoCliente | null = null;
    let menor = Infinity;
    let faltam = 0;
    for (const p of lista) {
      if (achados.has(p.id)) continue;
      faltam++;
      if (p.id === selecionado.id) continue;
      const d = Math.hypot(p.lngLat[0] - selecionado.lngLat[0], p.lngLat[1] - selecionado.lngLat[1]);
      if (d < menor) (menor = d), (perto = p);
    }
    return { lista, i, perto, faltam };
  }, [selecionado, pontos, achados]);
  const navegacao = naCategoria && naCategoria.i >= 0
    ? {
        posicao: naCategoria.i + 1,
        total: naCategoria.lista.length,
        faltam: naCategoria.faltam,
        onAnterior: () => selecionar(naCategoria.lista[(naCategoria.i - 1 + naCategoria.lista.length) % naCategoria.lista.length].id, true),
        onProximo: () => selecionar(naCategoria.lista[(naCategoria.i + 1) % naCategoria.lista.length].id, true),
        onMaisPerto: naCategoria.perto ? () => selecionar(naCategoria.perto!.id, true) : null,
      }
    : undefined;

  // Sem spoiler: o capítulo é deduzido das missões marcadas (e salvo, para a nuvem)
  useEffect(() => {
    if (!dadosMissoes) return;
    const alvo = semSpoiler ? capituloPeloProgresso(dadosMissoes.principais, achados) : TERMINEI;
    if (alvo !== capitulo) definirCapitulo(alvo);
  }, [dadosMissoes, semSpoiler, achados, capitulo]);

  // Missões visíveis: com "sem spoiler", só as concluídas e a próxima
  const missoes = useMemo(() => {
    if (!dadosMissoes) return [];
    const proxima = proximaMissao(dadosMissoes.principais, achados);
    const atual = capituloPeloProgresso(dadosMissoes.principais, achados);
    const ok = (m: Missao) => !semSpoiler || m.capitulo === null || achados.has(m.id) || m.id === proxima?.id;
    // secundárias: aparecem quando o capítulo delas já foi liberado
    const okSec = (m: Missao) => !semSpoiler || m.capitulo === null || achados.has(m.id) || m.capitulo <= atual;
    return [...dadosMissoes.principais.filter(ok), ...dadosMissoes.secundarias.filter(okSec)];
  }, [dadosMissoes, semSpoiler, achados]);
  const missaoAberta: Missao | null = missaoId ? missoes.find((m) => m.id === missaoId) ?? null : null;
  const missoesDoPonto = useMemo(() => {
    const mp = new Map<string, Missao[]>();
    for (const m of missoes) for (const l of m.locais) if (l.id) mp.set(l.id, [...(mp.get(l.id) ?? []), m]);
    return mp;
  }, [missoes]);
  // Pinos de missão no mapa: só na aba História
  const pinosMissao = useMemo(
    () => (aba === "historia" ? missoes.flatMap((m) => m.locais.map((l) => ({ id: m.id, lngLat: l.lngLat, titulo: m.titulo }))) : []),
    [aba, missoes],
  );

  const abrirMissao = (id: string | null) => {
    setMissaoId(id);
    if (id) {
      setSelId(null);
      setPinoId(null);
    }
  };
  // ---- Rotas ----
  /** Mostra só estas categorias no mapa (atalhos da busca e do guia de dinheiro) */
  const mostrarCategorias = (ids: CategoriaId[]) => {
    setAtivas(new Set(ids.filter((c) => TODAS.has(c))));
    setModo("todos");
    setBusca("");
    setSelId(null);
    setPainelAberto(false);
  };

  const tracarRota = (titulo: string, lista: PontoCliente[], incluirAchados = false) => {
    if (bloqueado) return passe.abrir("rota");
    evento("rota_tracada", { titulo });
    const faltam = incluirAchados ? lista : lista.filter((p) => !achados.has(p.id));
    if (faltam.length < 2) return;
    const ordem = ordenarRota(faltam, mapa.current?.centro() ?? undefined);
    setRota({ titulo, ids: ordem.map((p) => p.id) });
    setPainelAberto(false);
    setTimeout(() => mapa.current?.enquadrar(ordem.map((p) => p.lngLat)), 50);
  };
  // Rota vinda de outra página (/outfit -> /?rota=slug1,slug2&titulo=...): lojas a visitar, mesmo as já achadas
  useEffect(() => {
    if (!pontos) return;
    const q = new URLSearchParams(window.location.search);
    const slugs = q.get("rota")?.split(",").filter(Boolean) ?? [];
    if (!slugs.length) return;
    const porSlug = new Map(pontos.map((p) => [p.slug, p]));
    const lista = slugs.map((s) => porSlug.get(s)).filter((p): p is PontoCliente => !!p);
    if (lista.length >= 2) tracarRota(q.get("titulo") || t("Rota"), lista, true);
    else if (lista.length === 1) {
      setSelId(lista[0].id);
      setTimeout(() => mapa.current?.voarPara(lista[0]), 400);
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("rota");
    url.searchParams.delete("titulo");
    window.history.replaceState(null, "", url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pontos]);
  const paradas = useMemo(
    () => (rota ? rota.ids.map((id) => porId.get(id)).filter((p): p is PontoCliente => !!p) : []),
    [rota, porId],
  );
  const proxima = paradas.find((p) => !achados.has(p.id)) ?? null;
  const roteiroPontos = (r: (typeof roteiros)[number]) =>
    (pontos ?? []).filter((p) => r.categorias.includes(p.categoria) && (!r.regiao || p.regiao === r.regiao));

  const abrirPino = (id: string | null) => {
    setPinoId(id);
    if (id) {
      setSelId(null);
      setMissaoId(null);
    }
  };
  const verLocalDaMissao = (m: Missao, i: number) => {
    const l = m.locais[i];
    if (!l) return;
    if (l.id && porId.get(l.id)) {
      setMissaoId(null);
      selecionar(l.id, true);
    } else {
      mapa.current?.voarParaCoord(l.lngLat, 4.6);
      setPainelAberto(false);
    }
  };

  return (
    <div className={`app ${painelAberto ? "painel-aberto" : ""} ${selecionado || missaoAberta || pinoAberto || gangueAberta ? "com-cartao" : ""}`}>
      <header className="topo">
        <Link prefetch={false} href="/" className="topo-logo" aria-label={t("Rota Leonida, início")}>
          <LogoCabecalho />
        </Link>
        <div className="busca">
          <Search size={18} aria-hidden />
          <input
            type="search"
            placeholder={t("Buscar local, bairro, lugar real…")}
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              if (e.target.value) setPainelAberto(true);
            }}
            aria-label={t("Buscar no mapa")}
          />
          {busca && (
            <button className="icone-btn" onClick={() => setBusca("")} aria-label={t("Limpar busca")}>
              <X size={18} />
            </button>
          )}
        </div>
        {tela.suportado && (
          <button
            className={`icone-btn topo-sobre topo-tela ${tela.ativo ? "ligado" : ""}`}
            onClick={() => {
              setAviso(
                tela.ativo
                  ? t("Tela sempre ligada: desativado. O celular volta a apagar normalmente.")
                  : t("Tela sempre ligada: ativado. O celular não apaga enquanto o mapa estiver aberto."),
              );
              tela.alternar();
            }}
            aria-pressed={tela.ativo}
            aria-label={tela.ativo ? t("Tela sempre ligada: ativado") : t("Manter a tela ligada")}
            title={tela.ativo ? t("Tela sempre ligada (toque para desligar)") : t("Manter a tela ligada enquanto joga")}
          >
            {tela.ativo ? <Lightbulb size={20} /> : <LightbulbOff size={20} />}
          </button>
        )}
        {bloqueado && (
          <button
            type="button"
            className="btn-premium"
            onClick={() => {
              evento("passe_botao_topo");
              passe.abrir("completo");
            }}
            title={t("Liberar a versão completa: rotas, progresso salvo, pinos ilimitados e mapa offline")}
          >
            <Crown size={18} aria-hidden /> <span className="btn-premium__longo">{t("Liberar versão completa")}</span>
            <span className="btn-premium__curto">Premium</span>
          </button>
        )}
        <div className="topo-recursos">
          <Link prefetch={false} href="/outfit" className="btn-arsenal btn-recurso" aria-label={t("Montar outfit")} title={t("Montar outfit: preço total, lojas e rota")}>
            <Shirt size={18} aria-hidden /> <span>Outfit</span>
            {pecasOutfit > 0 && <b className="btn-topo-conta">{pecasOutfit}</b>}
          </Link>
          <Link prefetch={false} href="/flagra" className="btn-arsenal btn-recurso" aria-label="Flagra" title={t("Flagra: a rede de prints de Leonida")}>
            <Camera size={18} aria-hidden /> <span>Flagra</span>
          </Link>
          <Link prefetch={false} href="/armeiro" className="btn-arsenal btn-recurso" aria-label={t("Armeiro")} title={t("Armeiro: atributos, ficha e comparador de armas")}>
            <Crosshair size={18} aria-hidden /> <span>{t("Armeiro")}</span>
          </Link>
          <Link prefetch={false} href="/oficina" className="btn-arsenal btn-recurso" aria-label={t("Oficina")} title={t("Oficina: atributos, valor e comparador de carros")}>
            <Wrench size={18} aria-hidden /> <span>{t("Oficina")}</span>
          </Link>
        </div>
        <SeletorIdioma />
        <BotaoConta />
        <BotaoTutorial />
        <Link prefetch={false} href="/sobre" className="icone-btn topo-sobre" aria-label={t("Sobre o projeto")}>
          <Info size={20} />
        </Link>
      </header>

      <main className="area-mapa">
        <MapaLeonida
          ref={mapa}
          pontos={filtrados}
          achados={achados}
          selecionado={selecionado}
          onSelecionar={(id) => {
            setMissaoId(null);
            setPinoId(null);
            selecionar(id);
          }}
          favoritos={favoritos}
          pinos={listaPinos}
          onSelecionarPino={(id) => abrirPino(id)}
          modoPino={modoPino || modoSugestao}
          rota={paradas.map((p) => ({ lngLat: p.lngLat, feito: achados.has(p.id) }))}
          mostrarGangues={mostrarGangues}
          onSelecionarGangue={(id) => {
            setSelId(null);
            setMissaoId(null);
            setPinoId(null);
            setGangueId(id);
          }}
          onCliqueMapa={(lngLat) => {
            if (modoSugestao) {
              setModoSugestao(false);
              return setPedidoSugestao({ tipo: "novo", lngLat });
            }
            const novo = armaParaMarcar
              ? pinosStore.criar(lngLat, { nome: armaParaMarcar.nome, armaId: armaParaMarcar.id })
              : pinosStore.criar(lngLat);
            setModoPino(false);
            setArmaParaMarcar(null);
            abrirPino(novo.id);
          }}
          missoes={pinosMissao}
          onSelecionarMissao={(id) => abrirMissao(id)}
        />
        <button
          className={`botao-pino ${modoPino ? "ativo" : ""}`}
          onClick={() => {
            if (bloqueado && !modoPino && listaPinos.length >= PINOS_GRATIS) return passe.abrir("pinos");
            setModoPino((v) => !v);
            setModoSugestao(false);
            setArmaParaMarcar(null);
          }}
          aria-pressed={modoPino}
          aria-label={modoPino ? t("Cancelar novo pino") : t("Adicionar um pino meu")}
          title={modoPino ? t("Toque no mapa para colocar o pino") : t("Adicionar um pino meu")}
        >
          {modoPino ? <X size={20} /> : <MapPinPlus size={20} />}
        </button>
        <button
          className={`botao-pino botao-sugerir ${modoSugestao ? "ativo" : ""}`}
          onClick={() => {
            setModoPino(false);
            setModoSugestao((v) => !v);
          }}
          aria-pressed={modoSugestao}
          aria-label={modoSugestao ? t("Cancelar sugestão") : t("Sugerir local")}
          title={modoSugestao ? t("Toque no mapa onde fica o local") : t("Sugerir local")}
        >
          {modoSugestao ? <X size={20} /> : <MessageSquarePlus size={20} />}
        </button>
        {modoSugestao && <div className="aviso-modo">{t("Toque no mapa onde fica o local")}</div>}
        {pedidoSugestao && <SugerirLocal pedido={pedidoSugestao} onFechar={() => setPedidoSugestao(null)} />}
        {modoPino && (
          <div className="aviso-modo">
            {armaParaMarcar ? t("Toque onde está: {nome}", { nome: armaParaMarcar.nome }) : t("Toque no mapa onde quer o pino")}
          </div>
        )}
        {rota && (
          <div className="barra-rota" role="region" aria-label={t("Rota")}>
            <Route size={18} aria-hidden />
            <span className="barra-rota-texto">
              <b>{rota.titulo}</b>
              <small>
                {t("{feitas} de {total} paradas", { feitas: paradas.filter((p) => achados.has(p.id)).length, total: paradas.length })}
              </small>
            </span>
            {proxima && (
              <button className="chip chip-mini" onClick={() => selecionar(proxima.id, true)}>
                {t("Próxima")} <ChevronRight size={14} aria-hidden />
              </button>
            )}
            <button className="icone-btn" onClick={() => setRota(null)} aria-label={t("Encerrar rota")}>
              <X size={18} />
            </button>
          </div>
        )}
        {aviso && (
          <div className="aviso-toast" role="status">
            {aviso}
          </div>
        )}
        {erro && <div className="aviso-erro">{t("Não foi possível carregar os pontos. Recarregue a página.")}</div>}
      </main>

      <aside className="painel rl-sidebar" aria-label={t("Filtros e progresso")}>
        <span className="rl-sidebar__glow" aria-hidden />
        <span className="rl-sidebar__palm menu-palm" aria-hidden />
        <button className="painel-alca" onClick={() => setPainelAberto((v) => !v)} aria-expanded={painelAberto}>
          <span className="painel-alca-barra" />
          <span className="painel-resumo">
            <SlidersHorizontal size={16} aria-hidden />
            {pontos ? (
              <>
                <b>{formatarNumero(filtrados.length)}</b>&nbsp;
                {t("no mapa · {achados} de {total} achados", { achados: formatarNumero(totalAchados), total: formatarNumero(totalGeral) })}
              </>
            ) : (
              t("Carregando pontos…")
            )}
          </span>
          <ChevronUp size={18} className="painel-seta" aria-hidden />
        </button>

        <div className="painel-corpo" ref={corpoRef} onScroll={(e) => {
            // Encolhe o topo só se sobrar rolagem depois de encolher (senão o conteúdo passa a caber, a rolagem volta a 0
            // e o topo cresce de novo, piscando sem parar). Volta ao normal só bem perto do início.
            const el = e.currentTarget;
            const sobra = el.scrollHeight - el.clientHeight;
            const altura = fixoRef.current?.offsetHeight ?? 0;
            setCompacto((c) => (c ? el.scrollTop > 4 : el.scrollTop > 24 && sobra > altura + 40));
          }}>
          <div className={`menu-fixo${compacto ? " compacto" : ""}`} ref={fixoRef}>
          {/* cena rosa com a placa já desenhada (manual v3); rolando, vira faixa com a placa compacta */}
          <div className="rl-sidebar__header menu-cabecalho" role="img" aria-label="Rota Leonida">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="menu-cabecalho__compacta" src={MARCA.logoCompactoEscuro} alt="" width={960} height={294} />
          </div>
          <div className="menu-fixo__corpo">
          <div className="busca rl-search busca-menu">
            <Search size={18} aria-hidden />
            <input
              type="search"
              placeholder={t("Buscar local, bairro, carro…")}
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              aria-label={t("Buscar no mapa")}
            />
            {busca && (
              <button className="icone-btn" onClick={() => setBusca("")} aria-label={t("Limpar busca")}>
                <X size={18} />
              </button>
            )}
          </div>

          <div className="menu-contador" aria-label={t("Progresso geral")}>
            <p>
              <span className="menu-num">{pontos ? formatarNumero(filtrados.length) : "…"}</span>{" "}
              {t("no mapa · {achados} de {total} achados", { achados: formatarNumero(totalAchados), total: formatarNumero(totalGeral) })}
            </p>
            <b>{formatarNumero(totalGeral ? Math.round((totalAchados / totalGeral) * 1000) / 10 : 0)}%</b>
          </div>
          <div className="rl-progress">
            <div className="rl-progress__bar" style={{ width: `${Math.max(totalGeral ? Math.round((totalAchados / totalGeral) * 1000) / 10 : 0, totalAchados ? 1 : 0)}%` }} />
          </div>

          <div className="abas" role="tablist">
            <button role="tab" aria-selected={aba === "mapa"} className="rl-tab" onClick={() => setAba("mapa")}>
              <IconeMapa size={17} aria-hidden /> {t("Lugares")}
            </button>
            <button role="tab" aria-selected={aba === "historia"} className="rl-tab" onClick={() => setAba("historia")}>
              <BookOpen size={17} aria-hidden /> {t("História")}
            </button>
            <button role="tab" aria-selected={aba === "rotas"} className="rl-tab" onClick={() => setAba("rotas")}>
              <Route size={17} aria-hidden /> {t("Rotas")}
            </button>
            <button role="tab" aria-selected={aba === "real"} className="rl-tab" onClick={() => setAba("real")}>
              <Globe2 size={17} aria-hidden /> {t("Vida real")}
            </button>
          </div>
          </div>
          </div>
          <div className="menu-conteudo">
          <ComeceAqui
            totalAchados={totalAchados}
            onVerMapa={() => {
              setAba("mapa");
              setPainelAberto(false);
            }}
          />
          {aba === "mapa" && <MotivosPasse pontos={pontos} achados={achados} />}
          {(aba === "mapa" || aba === "rotas") && (
            <MetaDoDia
              achados={achados}
              onSelecionar={(id) => {
                setMissaoId(null);
                selecionar(id, true);
              }}
            />
          )}
          {(aba === "mapa" || aba === "rotas") && (
            <div className="atalho-vip atalho-destaque plano-destaque">
              <span className="atalho-novo">{t("Novo")}</span>
              <PlanoDeJogo
                pontos={pontos ?? []}
                achados={achados}
                dados={dadosMissoes}
                onSelecionar={(id) => {
                  setMissaoId(null);
                  selecionar(id, true);
                }}
              />
            </div>
          )}
          {bloqueado && aba !== "historia" && <CartaoPasse />}
          {aba !== "historia" && <CartaoLiberado />}
          <AvisoAntesDaMissao dados={dadosMissoes} achados={achados} />

          {aba === "real" ? (
            <section className="painel-real">
              <h2>{t("Lugares inspirados na vida real")}</h2>
              <p className="dica">
                {t(
                  "O mapa mostra só os {n} lugares do jogo que têm um lugar real equivalente na Flórida. Toque em um para ver a foto do jogo ao lado da foto real e abrir o endereço no Google Maps.",
                  { n: formatarNumero(filtrados.length) },
                )}
              </p>
              <div className="segmento" role="group" aria-label={t("Mostrar")}>
                {MODOS.map((m) => (
                  <button
                    key={m.id}
                    aria-pressed={modo === m.id}
                    onClick={() => setModo(m.id)}
                    aria-label={m.id === "favoritos" ? t(m.nome) : undefined}
                    title={m.id === "favoritos" ? t(m.nome) : undefined}
                  >
                    {m.id === "achados" && <span className="rl-chip__dot-achado" aria-hidden />}
                    {m.id === "favoritos" ? <Star size={15} aria-hidden /> : t(m.nome)}
                  </button>
                ))}
              </div>
              <p>
                <Link prefetch={false} href="/inspirado-em" className="chip">
                  {t("Ver a lista completa Jogo × Real")}
                </Link>
              </p>
              <h2 className="rl-section-title">{t("Curiosidades do mapa")}</h2>
              <p className="dica">{t("Prédios, casas, natureza e outros lugares de Leonida. Ligue os que quiser ver no mapa.")}</p>
              <PainelCategorias
                pontos={(pontosCondado ?? []).filter((p) => ehCuriosidade(p.categoria))}
                ativas={ativas}
                setAtivas={setAtivas}
                achados={achados}
                onSelecionarPonto={(id) => {
                  setMissaoId(null);
                  selecionar(id, true);
                }}
              />
            </section>
          ) : aba === "rotas" ? (
            <section className="painel-rotas">
              <p className="dica">{t("Rotas prontas, colecionáveis e a sua própria rota. O mapa liga os pontos numa ordem sugerida.")}</p>
              <Link prefetch={false} href="/guias" className="chip guias-chip">
                <ListChecks size={16} aria-hidden /> {t("Guias em checklist: colecionáveis e atividades")}
              </Link>
              <Link prefetch={false} href={idioma === "en" ? "/en/codes" : "/codigos"} className="chip guias-chip">
                <KeyRound size={16} aria-hidden /> {t("Códigos de cofres, portas e computadores")}
              </Link>
              <div className="atalho-vip atalho-destaque">
                <span className="atalho-novo">{t("Novo")}</span>
                <AtalhoCarrosFilme pontos={pontos ?? []} onRota={tracarRota} onSelecionar={(id) => {
                    setMissaoId(null);
                    selecionar(id, true);
                  }} />
              </div>
              <div className="atalho-vip atalho-destaque">
                <span className="atalho-novo">{t("Novo")}</span>
                <AtalhoLooksFilme pontos={pontos ?? []} onRota={tracarRota} onSelecionar={(id) => {
                    setMissaoId(null);
                    selecionar(id, true);
                  }} />
              </div>
              {(
                <div className="atalho-vip atalho-destaque">
                  <span className="atalho-novo">{t("Novo")}</span>
                  <AtalhoColecao
                    titulo={t("Cartas colecionáveis")}
                    sub={t("Todas as coleções, com onde achar")}
                    Icone={Layers}
                    categoria="cartas"
                    porColecao
                    pontos={pontos ?? []}
                    achados={achados}
                    onMostrar={mostrarCategorias}
                    onRota={tracarRota}
                    onSelecionar={(id) => {
                      setMissaoId(null);
                      selecionar(id, true);
                    }}
                  />
                </div>
              )}
              {(
                <div className="atalho-vip atalho-destaque">
                  <span className="atalho-novo">{t("Novo")}</span>
                  <AtalhoColecao
                    titulo={t("Relógios e visuais únicos")}
                    sub={t("Ark Royal, Crowex, Novak Laurent, penteados e mais")}
                    Icone={Watch}
                    categoria="visuais-unicos"
                    agrupar={agruparVisuais}
                    pontos={pontos ?? []}
                    achados={achados}
                    onMostrar={mostrarCategorias}
                    onRota={tracarRota}
                    onSelecionar={(id) => {
                      setMissaoId(null);
                      selecionar(id, true);
                    }}
                  />
                </div>
              )}
              {(
                <div className="atalho-vip atalho-destaque">
                  <span className="atalho-novo">{t("Novo")}</span>
                  <AtalhoColecao
                    titulo={t("Easter eggs")}
                    sub={t("Segredos e curiosidades escondidos")}
                    Icone={Egg}
                    categoria="easter-eggs"
                    pontos={pontos ?? []}
                    achados={achados}
                    onMostrar={mostrarCategorias}
                    onRota={tracarRota}
                    onSelecionar={(id) => {
                      setMissaoId(null);
                      selecionar(id, true);
                    }}
                  />
                </div>
              )}
              {(
                <div className="atalho-vip">
                <SeloPasse />
                <GanharDinheiro
                  pontos={pontos ?? []}
                  achados={achados}
                  onRota={tracarRota}
                  onMostrar={mostrarCategorias}
                />
                </div>
              )}
              <div className="rotas-prontas atalho">
                <Link prefetch={false} href="/calculadora" className="rl-feature">
                  <span className="rl-feature__icon">
                    <Calculator size={22} strokeWidth={2.4} aria-hidden />
                  </span>
                  <span className="rl-feature__txt">
                    <span className="rl-feature__title">{t("Quanto falta pra comprar")}</span>
                    <span className="rl-feature__sub">{t("Escolha o que quer e veja um plano para juntar o dinheiro")}</span>
                  </span>
                </Link>
              </div>

              {(
                <div className="atalho-vip">
                <SeloPasse />
                <MelhoresCarros
                  pontos={pontos ?? []}
                  achados={achados}
                  onSelecionar={(id) => {
                    setMissaoId(null);
                    selecionar(id, true);
                  }}
                  onRota={tracarRota}
                />
                </div>
              )}

              {(
                <div className="atalho-vip" onClickCapture={(e) => {
                  if ((e.target as HTMLElement).closest("summary") && passe.barrar("rota")) {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                }}>
                <SeloPasse />
                <AtalhoMinhaRota
                  porId={porId}
                  onRota={tracarRota}
                  onSelecionar={(id) => {
                    setMissaoId(null);
                    selecionar(id, true);
                  }}
                />
                </div>
              )}

              {(
                <div className="atalho-vip">
                <SeloPasse />
                <details className="rotas-prontas atalho">
                  <summary className="rl-feature">
                    <span className="rl-feature__icon">
                      <Route size={22} strokeWidth={2.4} aria-hidden />
                    </span>
                    <span className="rl-feature__txt">
                      <span className="rl-feature__title">{t("Rotas prontas")}</span>
                      <span className="rl-feature__sub">{t("Pegue tudo numa ordem sugerida")}</span>
                    </span>
                    <span className="rl-feature__palm menu-palm" aria-hidden />
                  </summary>
                  <p className="dica">
                    {t(
                      "Ordem sugerida a partir do centro do mapa, ligando os pontos em linha reta (não segue as ruas). Só entram os que você ainda não achou.",
                    )}
                  </p>
                  <ul className="rotas-botoes">
                    {roteiros.map((r) => {
                      const lista = roteiroPontos(r);
                      const faltam = lista.filter((p) => !achados.has(p.id)).length;
                      return (
                        <li key={r.id}>
                          <button disabled={faltam < 2} onClick={() => tracarRota(t(r.nome), lista)}>
                            <span className="rotas-botoes__emoji" aria-hidden>
                              {r.emoji}
                            </span>
                            <span className="rotas-botoes__txt">
                              <b>{t(r.nome)}</b>
                              <small>
                                {t(r.descricao)} {t("{n} paradas.", { n: faltam })}
                              </small>
                            </span>
                            <ChevronRight size={18} aria-hidden className="rotas-botoes__seta" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </details>
                </div>
              )}

            </section>
          ) : aba === "historia" ? (
            <PainelHistoria dados={dadosMissoes} concluidas={achados} onAbrirMissao={(id) => { abrirMissao(id); setPainelAberto(false); }} />
          ) : (
            <>
              <div className="filtros-barra">
                <div className="segmento" role="group" aria-label={t("Mostrar")}>
                  {MODOS.map((m) => (
                    <button
                      key={m.id}
                      aria-pressed={modo === m.id}
                      onClick={() => setModo(m.id)}
                      aria-label={m.id === "favoritos" ? t(m.nome) : undefined}
                      title={m.id === "favoritos" ? t(m.nome) : undefined}
                    >
                      {m.id === "achados" && <span className="rl-chip__dot-achado" aria-hidden />}
                      {m.id === "favoritos" ? <Star size={15} aria-hidden /> : t(m.nome)}
                    </button>
                  ))}
                </div>
                <div className="filtros-linha">
                  {condados.length > 1 && (
                    <label className="seletor-condado">
                      <MapPinned size={15} aria-hidden />
                      <select value={condado ?? ""} onChange={(e) => setCondado(e.target.value || null)} aria-label={t("Condado")}>
                        <option value="">{t("Todos os condados")}</option>
                        {condados.map(([c, n]) => (
                          <option key={c} value={c}>
                            {c.replace(/ County$/, "")} ({formatarNumero(n)})
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={15} aria-hidden />
                    </label>
                  )}
                  <button className="chip-mini" aria-pressed={mostrarGangues} onClick={() => setMostrarGangues((v) => !v)}>
                    <Skull size={15} aria-hidden /> {t("Gangues")}
                  </button>
                </div>
              </div>
              {!termo && (
                <section className="categorias">
                  <div className="categorias-cabeca">
                    <h2 className="rl-section-title">{t("O que mostrar")}</h2>
                    <button className="link-mini" onClick={() => setAtivas(new Set([...TODAS].filter((c) => !ehCuriosidade(c))))}>
                      <Eye size={14} aria-hidden /> {t("Tudo")}
                    </button>
                    <button className="link-mini" onClick={() => setAtivas(new Set())} disabled={ativas.size === 0}>
                      <EyeOff size={14} aria-hidden /> {t("Limpar")}
                    </button>
                  </div>
                  {ativas.size === 0 && <p className="dica">{t("Mapa limpo. Toque nas categorias abaixo para mostrar só o que quiser.")}</p>}
                  <PainelCategorias
                    pontos={(pontosCondado ?? []).filter((p) => !ehCuriosidade(p.categoria))}
                    ativas={ativas}
                    setAtivas={setAtivas}
                    achados={achados}
                    onSelecionarPonto={(id) => {
                      setMissaoId(null);
                      selecionar(id, true);
                    }}
                    onRota={(cat) =>
                      tracarRota(
                        t(CATEGORIA_POR_ID[cat].nome),
                        (pontos ?? []).filter((p) => p.categoria === cat),
                      )
                    }
                  />
                  {totalAchados > 0 && (
                    <button
                      className="link-perigo"
                      onClick={() => confirm(t("Apagar todo o progresso salvo neste aparelho?")) && progresso.limpar()}
                    >
                      {t("Zerar meu progresso")}
                    </button>
                  )}
                </section>
              )}

              {!termo && <ConviteConta />}
              {listaPinos.length > 0 && !termo && (
                <section className="meus-pinos">
                  <h2>{t("Meus pinos")}</h2>
                  <ul>
                    {listaPinos.map((p) => (
                      <li key={p.id}>
                        <button
                          onClick={() => {
                            abrirPino(p.id);
                            mapa.current?.voarParaCoord(p.lngLat, 6);
                            setPainelAberto(false);
                          }}
                        >
                          <Bookmark size={16} aria-hidden /> <b>{p.nome}</b>
                          {p.nota && <small> · {p.nota.slice(0, 50)}</small>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {termo && intencoesDaBusca(buscaAdiada, idioma).length > 0 && (
                <section className="atalhos-busca" aria-label={t("Atalhos para a sua pergunta")}>
                  {intencoesDaBusca(buscaAdiada, idioma).map((i) => {
                    const n = (pontos ?? []).filter((p) => i.categorias.includes(p.categoria)).length;
                    const resposta = respostaFaq(i.faq, idioma);
                    return (
                      <div key={i.id} className="atalho-busca">
                        <b>{i.titulo}</b>
                        {resposta && <p>{resposta}</p>}
                        <button className="btn btn-principal" onClick={() => mostrarCategorias(i.categorias)}>
                          <IconeCategoria id={i.categorias[0]} /> {t("Mostrar no mapa ({n})", { n: formatarNumero(n) })}
                        </button>
                      </div>
                    );
                  })}
                </section>
              )}

              {termo ? (
                <section className="resultados">
                  <h2>
                    {t(filtrados.length === 1 ? "{n} resultado para “{busca}”" : "{n} resultados para “{busca}”", {
                      n: formatarNumero(filtrados.length),
                      busca: buscaAdiada,
                    })}
                  </h2>
                  <ul>
                    {resultados.map((p) => (
                      <li key={p.id}>
                        <button onClick={() => selecionar(p.id, true)} className={achados.has(p.id) ? "achado" : ""}>
                          <IconeCategoria id={p.categoria} />
                          <span>
                            <b>{titulo(p)}</b>
                            <small>
                              {localPonto(p)}
                              {p.realNome ? ` · ${p.realNome}` : ""}
                            </small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {filtrados.length > resultados.length && <p className="dica">{t("Refine a busca para ver mais.")}</p>}
                </section>
              ) : null}
              {termo && <BuscaBanco termo={buscaAdiada} />}
            </>
          )}

          {!app.instalado && (app.podeInstalar || app.ios) && (
            <section className="bloco-offline">
              <h2>{t("Instalar o app")}</h2>
              {app.podeInstalar ? (
                <>
                  <p className="dica">{t("Abre direto da tela inicial, em tela cheia, como um aplicativo.")}</p>
                  <button className="chip" onClick={app.instalar}>
                    <Smartphone size={16} aria-hidden /> {t("Instalar a Rota Leonida")}
                  </button>
                </>
              ) : (
                <p className="dica">
                  {t("No iPhone: toque em")} <b>{t("Compartilhar")}</b> {t("(o quadrado com a seta) e depois em")}{" "}
                  <b>{t("Adicionar à Tela de Início")}</b>.
                </p>
              )}
            </section>
          )}

          {offline.estado !== "indisponivel" && (
            <section className="bloco-offline">
              <h2>{t("Usar como segunda tela")}</h2>
              {tela.suportado && (
                <button className="chip" aria-pressed={tela.ativo} onClick={tela.alternar}>
                  {tela.ativo ? <Lightbulb size={16} aria-hidden /> : <LightbulbOff size={16} aria-hidden />}
                  {tela.ativo ? t("Tela sempre ligada: ativado") : t("Manter a tela ligada enquanto joga")}
                </button>
              )}
              {offline.estado === "sim" ? (
                <p>
                  {t("Mapa salvo neste aparelho.")}{" "}
                  <button className="link-perigo" onClick={offline.remover}>
                    {t("Apagar (libera 25 MB)")}
                  </button>
                </p>
              ) : offline.estado === "baixando" ? (
                <p>{t("Baixando o mapa…")} {Math.round(offline.progresso * 100)}%</p>
              ) : (
                <>
                  <p className="dica">{t("Para usar no celular ao lado do console mesmo sem sinal. Ocupa 25 MB.")}</p>
                  <button className="chip" onClick={() => (bloqueado ? passe.abrir("offline") : (evento("offline_baixado"), offline.baixar()))}>
                    <Download size={16} aria-hidden /> {t("Baixar mapa para usar sem internet")}
                  </button>
                  {offline.estado === "erro" && <p className="dica">{t("Não deu certo. Tente de novo com uma conexão melhor.")}</p>}
                </>
              )}
            </section>
          )}

          <footer className="painel-rodape">
            <p>
              <Link prefetch={false} href="/perguntas-frequentes">{t("Perguntas frequentes")}</Link> · <Link prefetch={false} href="/conquistas">{t("Conquistas")}</Link> ·{" "}
              <Link prefetch={false} href="/easter-eggs">Easter eggs</Link> · <Link prefetch={false} href="/arsenal">{t("Arsenal (beta)")}</Link> · <Link prefetch={false} href="/roupas">{t("Roupas")}</Link> · <Link prefetch={false} href="/outfit">{t("Montar outfit")}</Link> · <Link prefetch={false} href="/armeiro">{t("Armeiro")}</Link> · <Link prefetch={false} href="/oficina">{t("Oficina")}</Link> ·{" "}
              <Link prefetch={false} href="/regioes">{t("Regiões")}</Link> · <Link prefetch={false} href="/calculadora">{t("Calculadora")}</Link> ·{" "}
              <Link prefetch={false} href="/guias">{t("Checklists")}</Link> · <Link prefetch={false} href="/sessao">{t("O que fazer hoje")}</Link> ·{" "}
              <Link prefetch={false} href="/tier-list">Tier list</Link> · <Link prefetch={false} href="/veiculos">{t("Veículos")}</Link> · <Link prefetch={false} href="/armas">{t("Armas")}</Link> ·{" "}
              <Link prefetch={false} href="/garagem">{t("Garagem ideal")}</Link> · <Link prefetch={false} href="/retrospectiva">{t("Retrospectiva 2026")}</Link> ·{" "}
              <Link prefetch={false} href="/inspirado-em">{t("Jogo × Real")}</Link> · <Link prefetch={false} href="/categorias">{t("Categorias")}</Link> ·{" "}
              <Link prefetch={false} href="/sobre">{t("Sobre, créditos e licenças")}</Link> · <Link prefetch={false} href="/privacidade">{t("Privacidade")}</Link> · <Link prefetch={false} href="/termos">{t("Termos de uso")}</Link>
            </p>
            <p>{t(CREDITO_MAPA)}</p>
            <p className="aviso-legal">{t(AVISO_LEGAL)}</p>
          </footer>
          </div>
        </div>
      </aside>

      {gangueAberta ? (
        <CartaoGangue gangue={gangueAberta} onFechar={() => setGangueId(null)} />
      ) : pinoAberto ? (
        <CartaoPino pino={pinoAberto} onFechar={() => abrirPino(null)} />
      ) : missaoAberta ? (
        <CartaoMissao
          missao={missaoAberta}
          concluida={achados.has(missaoAberta.id)}
          onFechar={() => abrirMissao(null)}
          onAlternar={() => progresso.definir(missaoAberta.id, !achados.has(missaoAberta.id))}
          onVerLocal={(i) => verLocalDaMissao(missaoAberta, i)}
        />
      ) : (
        selecionado && (
          <CartaoPonto
            ponto={selecionado}
            achado={achados.has(selecionado.id)}
            onFechar={() => selecionar(null)}
            onAlternarAchado={() => progresso.definir(selecionado.id, !achados.has(selecionado.id))}
            missoes={missoesDoPonto.get(selecionado.id) ?? []}
            favorito={favoritos.has(selecionado.id)}
            onAlternarFavorito={() => favoritosStore.definir(selecionado.id, !favoritos.has(selecionado.id))}
            onAbrirMissao={(id) => abrirMissao(id)}
            naRota={naMinhaRota.has(selecionado.id)}
            onAlternarRota={() => minhaRotaStore.definir(selecionado.id, !naMinhaRota.has(selecionado.id))}
            onReportar={() => setPedidoSugestao({ tipo: "erro", pontoId: selecionado.id, nomePonto: tituloPonto(selecionado), lngLat: selecionado.lngLat })}
            navegacao={navegacao}
          />
        )
      )}
    </div>
  );
}
