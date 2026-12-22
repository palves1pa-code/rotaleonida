"use client";

import maplibregl, { type GeoJSONSource, type Map as MLMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Protocol } from "pmtiles";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ENQUADRAMENTO_INICIAL, LIMITES } from "@/lib/coords";
import type { PontoCliente } from "@/lib/pontos-cliente";
import { CREDITO_MAPA, MIDIA_URL, TILES_URL } from "@/lib/site";
import { COR } from "@/lib/marca";
import { useIdioma } from "@/lib/idioma";
import { traduzir, type Idioma } from "@/lib/traducao";
import { ESCALA, imagensDoMapa } from "./icones";

let protocoloRegistrado = false;
type TileV4 = (params: maplibregl.RequestParameters, abort: AbortController) => Promise<maplibregl.GetResourceResponse<unknown>>;
/** Espera crescente entre tentativas: 0,5 s, 1,5 s e 4,5 s */
const ESPERAS = [500, 1500, 4500];
function registrarPmtiles() {
  if (protocoloRegistrado) return;
  const tile = new Protocol().tile as unknown as TileV4;
  // Com sinal fraco (celular), um pedaço do arquivo pode falhar; sem nova tentativa o
  // MapLibre deixa aquele quadrado azul para sempre. Tenta de novo antes de desistir.
  maplibregl.addProtocol("pmtiles", async (params, abort) => {
    for (let tentativa = 0; ; tentativa++) {
      try {
        return await tile(params, abort);
      } catch (erro) {
        if (abort.signal.aborted || tentativa >= ESPERAS.length) throw erro;
        await new Promise((r) => setTimeout(r, ESPERAS[tentativa]));
        if (abort.signal.aborted) throw erro;
      }
    }
  });
  protocoloRegistrado = true;
}

// Cor do mar nas imagens do mapa (tiles do gtadb), para o fundo emendar com elas
const OCEANO_DOS_TILES = "#2f90b0";
// Glyphs gerados da Barlow Condensed em public/glyphs (ver README)
const FONTE_DISPLAY = "Barlow Condensed ExtraBold";
const FONTE_ROTULO = "Barlow Condensed SemiBold";
// Escala do MapLibre: mundo = 512·2^z px. Tiles de 256 px => detalhe máximo no zoom 7 (gtadb z6).
const ZOOM_DETALHE = 5.6;

export interface MapaHandle {
  voarPara(p: PontoCliente): void;
  voarParaCoord(lngLat: [number, number], zoom?: number): void;
  centro(): [number, number] | null;
  enquadrar(pontos: [number, number][]): void;
}

export interface PinoProprio {
  id: string;
  lngLat: [number, number];
  nome: string;
}

export interface PinoMissao {
  id: string;
  lngLat: [number, number];
  titulo: string;
}

interface Props {
  pontos: PontoCliente[];
  achados: ReadonlySet<string>;
  selecionado: PontoCliente | null;
  onSelecionar(id: string | null): void;
  missoes?: PinoMissao[];
  onSelecionarMissao?(id: string): void;
  favoritos?: ReadonlySet<string>;
  pinos?: PinoProprio[];
  onSelecionarPino?(id: string): void;
  /** Modo "novo pino": o próximo toque no mapa cria um pino */
  modoPino?: boolean;
  onCliqueMapa?(lngLat: [number, number]): void;
  /** Paradas da rota em ordem (linha manga tracejada) */
  rota?: { lngLat: [number, number]; feito: boolean }[];
  mostrarGangues?: boolean;
  onSelecionarGangue?(id: string): void;
}

type Feicao = GeoJSON.Feature<GeoJSON.Point, { id: string; c: string; a: number; f: number; pr: number; n: string }>;

/** A partir deste zoom os blips dão lugar aos marcadores completos (todos, com nome) */
const ZOOM_MARCADORES = 5;

function paraGeoJSON(
  pontos: PontoCliente[],
  achados: ReadonlySet<string>,
  favoritos: ReadonlySet<string> = new Set(),
): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: pontos.map(
      (p): Feicao => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: p.lngLat },
        properties: { id: p.id, c: p.categoria, a: achados.has(p.id) ? 1 : 0, f: favoritos.has(p.id) ? 1 : 0, pr: p.premium ? 1 : 0, n: p.nome ?? "" },
      }),
    ),
  };
}

/** Espaço que o painel/cartão ocupa sobre o mapa, para centralizar o ponto na área visível */
function folgaDaInterface() {
  if (typeof window === "undefined") return 0;
  const desktop = window.matchMedia("(min-width: 900px)").matches;
  return desktop ? { left: 380, right: 0, top: 0, bottom: 0 } : { top: 60, bottom: Math.round(window.innerHeight * 0.45), left: 0, right: 0 };
}

type Rotulo = GeoJSON.Feature<GeoJSON.Point, { tipo: string; nome: string; original: string }>;

/** Nome do rótulo no idioma: em inglês vale o nome original do jogo; nos outros, o dicionário (PT é a chave) */
function nomeDoRotulo(p: Rotulo["properties"], idioma: Idioma) {
  if (idioma === "en" && p.tipo !== "condado" && p.original) return p.original;
  return traduzir(idioma, p.nome);
}

/** Placa do condado: "CONDADO DE" pequeno acima do nome (em inglês, "COUNTY" pequeno abaixo) */
function textoCondado(idioma: Idioma) {
  const pequeno = { "font-scale": 0.5, "text-font": ["literal", [FONTE_ROTULO]], "text-color": COR.manga };
  const termo = traduzir(idioma, "CONDADO DE");
  return idioma === "en"
    ? ["format", ["get", "nome"], {}, `\n${termo}`, pequeno]
    : ["format", `${termo}\n`, pequeno, ["get", "nome"], {}];
}

function textoGangue(idioma: Idioma) {
  return ["format", `${traduzir(idioma, "TERRITÓRIO")}\n`, { "font-scale": 0.6, "text-font": ["literal", [FONTE_ROTULO]] }, ["get", "nome"], {}];
}

function folgaInicial() {
  const desktop = window.matchMedia("(min-width: 900px)").matches;
  return { top: 70, bottom: desktop ? 16 : 70, left: 12, right: 12 };
}

export const MapaLeonida = forwardRef<MapaHandle, Props>(function MapaLeonida(
  { pontos, achados, selecionado, onSelecionar, missoes = [], onSelecionarMissao, favoritos, pinos = [], onSelecionarPino, modoPino = false, onCliqueMapa, rota = [], mostrarGangues = false, onSelecionarGangue },
  ref,
) {
  const idioma = useIdioma();
  const container = useRef<HTMLDivElement>(null);
  const mapa = useRef<MLMap | null>(null);
  const rotulosBase = useRef<Promise<GeoJSON.FeatureCollection<GeoJSON.Point> | null> | null>(null);
  const [pronto, setPronto] = useState(false);
  const aoSelecionar = useRef(onSelecionar);
  aoSelecionar.current = onSelecionar;
  const aoSelecionarMissao = useRef(onSelecionarMissao);
  aoSelecionarMissao.current = onSelecionarMissao;
  const aoSelecionarPino = useRef(onSelecionarPino);
  aoSelecionarPino.current = onSelecionarPino;
  const aoClicarMapa = useRef(onCliqueMapa);
  aoClicarMapa.current = onCliqueMapa;
  const aoSelecionarGangue = useRef(onSelecionarGangue);
  aoSelecionarGangue.current = onSelecionarGangue;
  const emModoPino = useRef(modoPino);
  emModoPino.current = modoPino;

  useImperativeHandle(ref, () => ({
    voarPara(p) {
      const m = mapa.current;
      if (!m) return;
      m.flyTo({ center: p.lngLat, zoom: Math.max(m.getZoom(), ZOOM_DETALHE + 0.6), padding: folgaDaInterface(), speed: 1.6 });
    },
    voarParaCoord(lngLat, zoom = 4.6) {
      mapa.current?.flyTo({ center: lngLat, zoom, padding: folgaDaInterface(), speed: 1.6 });
    },
    centro() {
      const c = mapa.current?.getCenter();
      return c ? [c.lng, c.lat] : null;
    },
    enquadrar(pts) {
      const m = mapa.current;
      if (!m || !pts.length) return;
      const lngs = pts.map((p) => p[0]), lats = pts.map((p) => p[1]);
      const f = folgaDaInterface();
      m.fitBounds(
        [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
        { padding: typeof f === "number" ? 40 : { top: f.top + 60, bottom: f.bottom + 40, left: f.left + 40, right: f.right + 40 }, maxZoom: 6.5 },
      );
    },
  }));

  // Cria o mapa uma única vez
  useEffect(() => {
    if (!container.current) return;
    registrarPmtiles();
    const origem = window.location.origin;
    const tiles = new URL(TILES_URL, origem).href;

    const m = new maplibregl.Map({
      container: container.current,
      style: {
        version: 8,
        // letras do mapa no R2 (não contam requisições na Vercel)
        glyphs: `${new URL(MIDIA_URL, origem).href.replace(/\/$/, "")}/glyphs/{fontstack}/{range}.pbf`,
        sources: {
          leonida: {
            type: "raster",
            url: `pmtiles://${tiles}`,
            tileSize: 256,
            attribution: `<a href="/sobre">${CREDITO_MAPA}</a>`,
          },
          pontos: {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
          },
          selecao: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
          missoes: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
          pinos: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
          rota: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
          gangues: { type: "geojson", data: `${origem}/data/gangues.json` },
          // Nomes de condados, cidades e áreas (polígonos do gtadb, ver scripts/build-rotulos.mjs)
          rotulos: { type: "geojson", data: `${origem}/data/rotulos.json` },
        },
        layers: [
          { id: "fundo", type: "background", paint: { "background-color": OCEANO_DOS_TILES } },
          { id: "leonida", type: "raster", source: "leonida", paint: { "raster-fade-duration": 150 } },
          {
            // Territórios de gangues (camada opcional, desligada por padrão)
            id: "gangues-area",
            type: "fill",
            source: "gangues",
            filter: ["!=", ["geometry-type"], "Point"],
            layout: { visibility: "none" },
            paint: { "fill-color": COR.neonRosa, "fill-opacity": 0.18 },
          },
          {
            id: "gangues-borda",
            type: "line",
            source: "gangues",
            filter: ["!=", ["geometry-type"], "Point"],
            layout: { visibility: "none" },
            paint: { "line-color": COR.neonRosa, "line-width": 2, "line-dasharray": [3, 2] },
          },
          {
            // Zoom afastado: blips redondos por categoria, sem sobreposição (o mapa mostra uma
            // amostra limpa de cada área; ao aproximar, aparecem todos os marcadores)
            id: "blips",
            type: "symbol",
            source: "pontos",
            maxzoom: ZOOM_MARCADORES,
            layout: {
              "icon-image": ["case", ["==", ["get", "a"], 1], "blip-achado", ["concat", "blip-", ["get", "c"]]],
              "icon-size": ["interpolate", ["linear"], ["zoom"], 1, 0.72, 4, 0.9, ZOOM_MARCADORES, 1],
              "icon-padding": 1,
              // favoritos primeiro, achados por último
              "symbol-sort-key": ["-", ["*", ["get", "a"], 10], ["get", "f"]],
            },
          },
          {
            id: "pontos",
            type: "symbol",
            source: "pontos",
            minzoom: ZOOM_MARCADORES,
            layout: {
              "icon-image": [
                "case",
                ["==", ["get", "a"], 1], "marcador-achado",
                ["==", ["get", "f"], 1], "marcador-destaque",
                ["==", ["get", "pr"], 1], "marcador-premium",
                ["concat", "cat-", ["get", "c"]],
              ],
              // Âncora no centro da base: a ponta do marcador é o local exato
              "icon-anchor": "bottom",
              "icon-size": ["interpolate", ["linear"], ["zoom"], 4, 0.5, 7, 0.68, 9, 0.85],
              "icon-allow-overlap": true,
              "symbol-sort-key": ["get", "a"],
              "text-field": ["step", ["zoom"], "", 6.5, ["get", "n"]],
              "text-font": [FONTE_ROTULO],
              "text-size": 14,
              "text-offset": [0, 0.2],
              "text-anchor": "top",
              "text-optional": true,
              "text-max-width": 9,
            },
            paint: { "text-color": COR.branco, "text-halo-color": COR.noite, "text-halo-width": 1.6 },
          },
          {
            id: "rotulo-agua",
            type: "symbol",
            source: "rotulos",
            minzoom: 1,
            maxzoom: 5,
            filter: ["==", ["get", "tipo"], "agua"],
            layout: {
              "text-field": ["get", "nome"],
              "text-font": [FONTE_ROTULO],
              "text-size": 15,
              "text-letter-spacing": 0.14,
              "text-transform": "uppercase",
              "text-max-width": 8,
            },
            paint: { "text-color": COR.branco, "text-opacity": 0.8 },
          },
          {
            id: "rotulo-area",
            type: "symbol",
            source: "rotulos",
            minzoom: 3,
            filter: ["all", ["==", ["get", "tipo"], "area"], ["<=", ["get", "zmin"], ["zoom"]]],
            layout: {
              "text-field": ["get", "nome"],
              "text-font": [FONTE_ROTULO],
              "text-size": ["interpolate", ["linear"], ["zoom"], 3, 14, 5, 16, 8, 19],
              "text-max-width": 7,
              "symbol-sort-key": ["get", "ordem"],
              "text-padding": 4,
            },
            paint: { "text-color": COR.branco, "text-halo-color": COR.noite, "text-halo-width": 1.8 },
          },
          {
            id: "rotulo-cidade",
            type: "symbol",
            source: "rotulos",
            minzoom: 2,
            maxzoom: 7,
            filter: ["all", ["==", ["get", "tipo"], "cidade"], ["<=", ["get", "zmin"], ["zoom"]]],
            layout: {
              "text-field": ["get", "nome"],
              "text-font": [FONTE_DISPLAY],
              "text-size": ["interpolate", ["linear"], ["zoom"], 2, 17, 4, 22, 6, 27],
              "text-max-width": 8,
              "symbol-sort-key": ["get", "ordem"],
            },
            paint: { "text-color": COR.branco, "text-halo-color": COR.noite, "text-halo-width": 2.2 },
          },
          {
            // Estilo placa: "CONDADO DE" pequeno em manga, nome em Barlow Condensed 800
            id: "rotulo-condado",
            type: "symbol",
            source: "rotulos",
            maxzoom: 4.2,
            filter: ["==", ["get", "tipo"], "condado"],
            layout: {
              "text-field": textoCondado("pt") as maplibregl.ExpressionSpecification,
              "text-font": [FONTE_DISPLAY],
              "text-size": ["interpolate", ["linear"], ["zoom"], 0.5, 22, 4, 32],
              "text-letter-spacing": 0.08,
              "text-allow-overlap": true,
            },
            paint: {
              "text-color": COR.branco,
              "text-halo-color": COR.noite,
              "text-halo-width": 2.4,
              "text-opacity": ["interpolate", ["linear"], ["zoom"], 3.4, 1, 4.2, 0],
            },
          },
          {
            id: "gangues-rotulo",
            type: "symbol",
            source: "gangues",
            filter: ["==", ["geometry-type"], "Point"],
            layout: {
              visibility: "none",
              "text-field": textoGangue("pt") as maplibregl.ExpressionSpecification,
              "text-font": [FONTE_DISPLAY],
              "text-size": ["interpolate", ["linear"], ["zoom"], 2, 14, 6, 20],
              "text-letter-spacing": 0.04,
              "text-allow-overlap": true,
            },
            paint: { "text-color": COR.neonRosa, "text-halo-color": COR.noite, "text-halo-width": 2 },
          },
          {
            // Rota: linha manga tracejada, como faixa de pista (BRAND.md)
            id: "rota-linha",
            type: "line",
            source: "rota",
            filter: ["==", ["geometry-type"], "LineString"],
            layout: { "line-cap": "butt", "line-join": "round" },
            paint: { "line-color": COR.manga, "line-width": 4, "line-dasharray": [2, 1.5] },
          },
          {
            id: "rota-paradas",
            type: "circle",
            source: "rota",
            filter: ["==", ["geometry-type"], "Point"],
            paint: {
              "circle-radius": 11,
              "circle-color": ["case", ["==", ["get", "feito"], 1], COR.noite, COR.manga],
              "circle-stroke-color": COR.noite,
              "circle-stroke-width": 2,
            },
          },
          {
            id: "rota-numeros",
            type: "symbol",
            source: "rota",
            filter: ["==", ["geometry-type"], "Point"],
            layout: {
              "text-field": ["to-string", ["get", "n"]],
              "text-font": [FONTE_DISPLAY],
              "text-size": 14,
              "text-allow-overlap": true,
              "text-ignore-placement": true,
            },
            paint: { "text-color": ["case", ["==", ["get", "feito"], 1], COR.manga, COR.noite] },
          },
          {
            // Pinos próprios do jogador
            id: "pinos",
            type: "symbol",
            source: "pinos",
            layout: {
              "icon-image": "pino",
              "icon-anchor": "bottom",
              "icon-size": ["interpolate", ["linear"], ["zoom"], 2, 0.6, 7, 0.85],
              "icon-allow-overlap": true,
              "text-field": ["get", "nome"],
              "text-font": [FONTE_ROTULO],
              "text-size": 14,
              "text-anchor": "top",
              "text-offset": [0, 0.2],
              "text-optional": true,
            },
            paint: { "text-color": COR.branco, "text-halo-color": COR.verde, "text-halo-width": 2 },
          },
          {
            // Missões da história (só na aba História, respeitando o anti-spoiler)
            id: "missoes",
            type: "symbol",
            source: "missoes",
            layout: {
              "icon-image": "missao",
              "icon-anchor": "bottom",
              "icon-size": ["interpolate", ["linear"], ["zoom"], 2, 0.6, 7, 0.85],
              "icon-allow-overlap": true,
              "text-field": ["get", "titulo"],
              "text-font": [FONTE_ROTULO],
              "text-size": 14,
              "text-anchor": "top",
              "text-offset": [0, 0.2],
              "text-optional": true,
            },
            paint: { "text-color": COR.manga, "text-halo-color": COR.noite, "text-halo-width": 1.8 },
          },
          {
            // Destaque: ponto selecionado com o marcador rosa da marca
            id: "selecao",
            type: "symbol",
            source: "selecao",
            layout: {
              "icon-image": "marcador-destaque",
              "icon-anchor": "bottom",
              "icon-size": 1,
              "icon-allow-overlap": true,
              "icon-ignore-placement": true,
            },
          },
        ],
      },
      bounds: ENQUADRAMENTO_INICIAL,
      fitBoundsOptions: { padding: folgaInicial() },
      maxBounds: LIMITES,
      minZoom: 0.5,
      maxZoom: 9,
      renderWorldCopies: false,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: { compact: true },
    });
    m.touchZoomRotate.disableRotation();
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    mapa.current = m;

    m.on("load", async () => {
      // Reenquadra com o tamanho final do contêiner (no construtor ele pode ainda não estar pronto)
      const q = new URLSearchParams(window.location.search);
      if (!q.get("p") && !q.get("centro")) {
        m.fitBounds(ENQUADRAMENTO_INICIAL, { padding: folgaInicial(), animate: false });
      }
      const imagens = await imagensDoMapa();
      for (const [nome, img] of imagens) if (!m.hasImage(nome)) m.addImage(nome, img, { pixelRatio: ESCALA });
      setPronto(true);
    });

    m.on("click", async (e) => {
      if (emModoPino.current) return aoClicarMapa.current?.([e.lngLat.lng, e.lngLat.lat]);
      const [f] = m.queryRenderedFeatures(e.point, { layers: ["pinos", "missoes", "blips", "pontos"] });
      if (!f) {
        const [g] = m.getLayoutProperty("gangues-area", "visibility") === "visible"
          ? m.queryRenderedFeatures(e.point, { layers: ["gangues-rotulo", "gangues-area"] })
          : [];
        if (g) return aoSelecionarGangue.current?.(String(g.properties.id));
        return aoSelecionar.current(null);
      }
      if (f.layer.id === "missoes") return aoSelecionarMissao.current?.(String(f.properties.id));
      if (f.layer.id === "pinos") return aoSelecionarPino.current?.(String(f.properties.id));
      aoSelecionar.current(String(f.properties.id));
    });
    for (const camada of ["pinos", "missoes", "blips", "pontos"]) {
      m.on("mouseenter", camada, () => (m.getCanvas().style.cursor = "pointer"));
      m.on("mouseleave", camada, () => (m.getCanvas().style.cursor = ""));
    }

    // Quadrados que falharam mesmo após as tentativas: recarrega a fonte quando a conexão
    // volta, quando o app volta para a frente ou no próximo movimento (no máximo a cada 8 s)
    let falhou = false;
    let ultimaRecarga = 0;
    const recarregar = () => {
      if (!falhou || Date.now() - ultimaRecarga < 8000 || document.visibilityState !== "visible") return;
      falhou = false;
      ultimaRecarga = Date.now();
      (m.getSource("leonida") as maplibregl.RasterTileSource | undefined)?.setUrl(`pmtiles://${tiles}`);
    };
    m.on("error", (e) => {
      if ((e as { sourceId?: string }).sourceId === "leonida") falhou = true;
    });
    m.on("moveend", recarregar);
    window.addEventListener("online", recarregar);
    document.addEventListener("visibilitychange", recarregar);

    return () => {
      window.removeEventListener("online", recarregar);
      document.removeEventListener("visibilitychange", recarregar);
      m.remove();
      mapa.current = null;
    };
  }, []);

  // Atualiza os pontos visíveis (filtros, busca, achados)
  useEffect(() => {
    if (!pronto) return;
    (mapa.current?.getSource("pontos") as GeoJSONSource | undefined)?.setData(paraGeoJSON(pontos, achados, favoritos));
  }, [pronto, pontos, achados, favoritos]);

  // Pinos próprios
  useEffect(() => {
    if (!pronto) return;
    (mapa.current?.getSource("pinos") as GeoJSONSource | undefined)?.setData({
      type: "FeatureCollection",
      features: pinos.map((p) => ({ type: "Feature", geometry: { type: "Point", coordinates: p.lngLat }, properties: { id: p.id, nome: p.nome } })),
    });
  }, [pronto, pinos]);

  // Rota
  useEffect(() => {
    if (!pronto) return;
    const feats: GeoJSON.Feature[] = [];
    if (rota.length > 1) feats.push({ type: "Feature", geometry: { type: "LineString", coordinates: rota.map((r) => r.lngLat) }, properties: {} });
    rota.forEach((r, i) =>
      feats.push({ type: "Feature", geometry: { type: "Point", coordinates: r.lngLat }, properties: { n: i + 1, feito: r.feito ? 1 : 0 } }),
    );
    (mapa.current?.getSource("rota") as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features: feats });
  }, [pronto, rota]);

  // Camada de gangues
  useEffect(() => {
    if (!pronto) return;
    for (const id of ["gangues-area", "gangues-borda", "gangues-rotulo"])
      mapa.current?.setLayoutProperty(id, "visibility", mostrarGangues ? "visible" : "none");
  }, [pronto, mostrarGangues]);

  // Idioma: nomes dos rótulos, placas de condado/território e dicas dos botões, sem recriar o mapa
  useEffect(() => {
    const m = mapa.current;
    if (!pronto || !m) return;
    let ativo = true;
    m.setLayoutProperty("rotulo-condado", "text-field", textoCondado(idioma));
    m.setLayoutProperty("gangues-rotulo", "text-field", textoGangue(idioma));
    rotulosBase.current ??= fetch(`${window.location.origin}/data/rotulos.json`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    rotulosBase.current.then((base) => {
      if (!ativo || !base || mapa.current !== m) return;
      (m.getSource("rotulos") as GeoJSONSource | undefined)?.setData({
        ...base,
        features: (base.features as Rotulo[]).map((f) => ({ ...f, properties: { ...f.properties, nome: nomeDoRotulo(f.properties, idioma) } })),
      });
    });
    const dicas: [string, string][] = [
      [".maplibregl-ctrl-zoom-in", "Aproximar"],
      [".maplibregl-ctrl-zoom-out", "Afastar"],
      [".maplibregl-ctrl-attrib-button", "Mostrar créditos"],
    ];
    for (const [sel, pt] of dicas) {
      const b = m.getContainer().querySelector<HTMLElement>(sel);
      if (b) {
        b.title = traduzir(idioma, pt);
        b.setAttribute("aria-label", traduzir(idioma, pt));
      }
    }
    // Crédito do mapa (o MapLibre monta o texto uma vez; trocamos só o conteúdo do link)
    const credito = m.getContainer().querySelector<HTMLAnchorElement>('.maplibregl-ctrl-attrib-inner a[href="/sobre"]');
    if (credito) credito.textContent = traduzir(idioma, CREDITO_MAPA);
    return () => {
      ativo = false;
    };
  }, [pronto, idioma]);

  // Cursor de mira no modo "novo pino"
  useEffect(() => {
    const c = mapa.current?.getCanvas();
    if (c) c.style.cursor = modoPino ? "crosshair" : "";
  }, [modoPino]);

  // Pinos de missão
  useEffect(() => {
    if (!pronto) return;
    (mapa.current?.getSource("missoes") as GeoJSONSource | undefined)?.setData({
      type: "FeatureCollection",
      features: missoes.map((p) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: p.lngLat },
        properties: { id: p.id, titulo: p.titulo },
      })),
    });
  }, [pronto, missoes]);

  // Destaque do ponto selecionado
  useEffect(() => {
    if (!pronto) return;
    const fonte = mapa.current?.getSource("selecao") as GeoJSONSource | undefined;
    fonte?.setData({
      type: "FeatureCollection",
      features: selecionado
        ? [{ type: "Feature", geometry: { type: "Point", coordinates: selecionado.lngLat }, properties: {} }]
        : [],
    });
  }, [pronto, selecionado]);

  return (
    <div
      ref={container}
      className="mapa"
      aria-label={traduzir(idioma, "Mapa interativo de Leonida")}
      // fora da área desenhada aparece o fundo: mesma cor do mar dos tiles, para não haver emenda
      style={{ background: OCEANO_DOS_TILES }}
    />
  );
});
