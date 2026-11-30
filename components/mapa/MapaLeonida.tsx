"use client";

import maplibregl, { type GeoJSONSource, type Map as MLMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Protocol } from "pmtiles";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ENQUADRAMENTO_INICIAL, LIMITES } from "@/lib/coords";
import type { PontoCliente } from "@/lib/pontos-cliente";
import { TILES_URL } from "@/lib/site";
import { imagensDosMarcadores } from "./icones";

let protocoloRegistrado = false;
function registrarPmtiles() {
  if (protocoloRegistrado) return;
  maplibregl.addProtocol("pmtiles", new Protocol().tile);
  protocoloRegistrado = true;
}

const OCEANO = "#2f90b0";
const ROSA = "#ff3ea5";
// Escala do MapLibre: mundo = 512·2^z px. Tiles de 256 px => detalhe máximo no zoom 7 (gtadb z6).
const ZOOM_DETALHE = 5.6;

export interface MapaHandle {
  voarPara(p: PontoCliente): void;
}

interface Props {
  pontos: PontoCliente[];
  achados: ReadonlySet<string>;
  selecionado: PontoCliente | null;
  onSelecionar(id: string | null): void;
}

type Feicao = GeoJSON.Feature<GeoJSON.Point, { id: string; c: string; a: number; n: string }>;

function paraGeoJSON(pontos: PontoCliente[], achados: ReadonlySet<string>): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: pontos.map(
      (p): Feicao => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: p.lngLat },
        properties: { id: p.id, c: p.categoria, a: achados.has(p.id) ? 1 : 0, n: p.nome ?? "" },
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

function folgaInicial() {
  const desktop = window.matchMedia("(min-width: 900px)").matches;
  return { top: 70, bottom: desktop ? 16 : 70, left: 12, right: 12 };
}

export const MapaLeonida = forwardRef<MapaHandle, Props>(function MapaLeonida(
  { pontos, achados, selecionado, onSelecionar },
  ref,
) {
  const container = useRef<HTMLDivElement>(null);
  const mapa = useRef<MLMap | null>(null);
  const [pronto, setPronto] = useState(false);
  const aoSelecionar = useRef(onSelecionar);
  aoSelecionar.current = onSelecionar;

  useImperativeHandle(ref, () => ({
    voarPara(p) {
      const m = mapa.current;
      if (!m) return;
      m.flyTo({ center: p.lngLat, zoom: Math.max(m.getZoom(), ZOOM_DETALHE + 0.6), padding: folgaDaInterface(), speed: 1.6 });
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
        glyphs: `${origem}/glyphs/{fontstack}/{range}.pbf`,
        sources: {
          leonida: {
            type: "raster",
            url: `pmtiles://${tiles}`,
            tileSize: 256,
            attribution:
              '<a href="/sobre">Mapa e pontos: GTA VI Mapping Community / gtadb.org (CC BY 4.0)</a>',
          },
          pontos: {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
            cluster: true,
            clusterMaxZoom: 4,
            clusterRadius: 44,
          },
          selecao: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
          // Nomes de condados, cidades e áreas (polígonos do gtadb, ver scripts/build-rotulos.mjs)
          rotulos: { type: "geojson", data: `${origem}/data/rotulos.json` },
        },
        layers: [
          { id: "fundo", type: "background", paint: { "background-color": OCEANO } },
          { id: "leonida", type: "raster", source: "leonida", paint: { "raster-fade-duration": 150 } },
          {
            id: "cluster-brilho",
            type: "circle",
            source: "pontos",
            filter: ["has", "point_count"],
            paint: {
              "circle-color": ROSA,
              "circle-opacity": 0.35,
              "circle-blur": 0.6,
              "circle-radius": ["step", ["get", "point_count"], 24, 25, 30, 100, 36, 400, 44],
            },
          },
          {
            id: "clusters",
            type: "circle",
            source: "pontos",
            filter: ["has", "point_count"],
            paint: {
              "circle-color": "#1a0b33",
              "circle-stroke-color": ROSA,
              "circle-stroke-width": 2.5,
              "circle-radius": ["step", ["get", "point_count"], 15, 25, 19, 100, 23, 400, 28],
            },
          },
          {
            id: "cluster-contagem",
            type: "symbol",
            source: "pontos",
            filter: ["has", "point_count"],
            layout: {
              "text-field": ["get", "point_count_abbreviated"],
              "text-font": ["Open Sans Semibold"],
              "text-size": 13,
              "text-allow-overlap": true,
            },
            paint: { "text-color": "#ffffff" },
          },
          {
            id: "pontos",
            type: "symbol",
            source: "pontos",
            filter: ["!", ["has", "point_count"]],
            layout: {
              "icon-image": ["concat", "cat-", ["get", "c"], ["case", ["==", ["get", "a"], 1], "-ok", ""]],
              "icon-size": ["interpolate", ["linear"], ["zoom"], 4, 0.55, 7, 0.8, 9, 1],
              "icon-allow-overlap": true,
              "symbol-sort-key": ["get", "a"],
              "text-field": ["step", ["zoom"], "", 6.5, ["get", "n"]],
              "text-font": ["Open Sans Semibold"],
              "text-size": 12,
              "text-offset": [0, 1.5],
              "text-anchor": "top",
              "text-optional": true,
              "text-max-width": 9,
            },
            paint: {
              "text-color": "#ffffff",
              "text-halo-color": "#1a0b33",
              "text-halo-width": 1.6,
            },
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
              "text-font": ["Open Sans Semibold"],
              "text-size": 13,
              "text-letter-spacing": 0.25,
              "text-max-width": 8,
            },
            paint: { "text-color": "#d4fbff", "text-opacity": 0.85, "text-halo-color": "#1d6f8a", "text-halo-width": 1 },
          },
          {
            id: "rotulo-area",
            type: "symbol",
            source: "rotulos",
            minzoom: 3,
            filter: ["all", ["==", ["get", "tipo"], "area"], ["<=", ["get", "zmin"], ["zoom"]]],
            layout: {
              "text-field": ["get", "nome"],
              "text-font": ["Open Sans Semibold"],
              "text-size": ["interpolate", ["linear"], ["zoom"], 3, 12, 5, 14, 8, 17],
              "text-max-width": 7,
              "symbol-sort-key": ["get", "ordem"],
              "text-padding": 4,
            },
            paint: { "text-color": "#ffffff", "text-halo-color": "#0f3646", "text-halo-width": 2 },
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
              "text-font": ["Open Sans Semibold"],
              "text-size": ["interpolate", ["linear"], ["zoom"], 2, 15, 4, 19, 6, 23],
              "text-letter-spacing": 0.04,
              "text-max-width": 8,
              "symbol-sort-key": ["get", "ordem"],
            },
            paint: { "text-color": "#ffffff", "text-halo-color": "#1a0b33", "text-halo-width": 2.4 },
          },
          {
            id: "rotulo-condado",
            type: "symbol",
            source: "rotulos",
            maxzoom: 4.2,
            filter: ["==", ["get", "tipo"], "condado"],
            layout: {
              "text-field": ["format", "CONDADO DE\n", { "font-scale": 0.55 }, ["get", "nome"], {}],
              "text-font": ["Open Sans Semibold"],
              "text-size": ["interpolate", ["linear"], ["zoom"], 0.5, 16, 4, 24],
              "text-letter-spacing": 0.18,
              "text-allow-overlap": true,
            },
            paint: {
              "text-color": "#ffffff",
              "text-halo-color": "rgba(255, 62, 165, 0.9)",
              "text-halo-width": 2,
              "text-halo-blur": 1.5,
              "text-opacity": ["interpolate", ["linear"], ["zoom"], 3.4, 1, 4.2, 0],
            },
          },
          {
            id: "selecao",
            type: "circle",
            source: "selecao",
            paint: {
              "circle-radius": 22,
              "circle-color": "rgba(0,0,0,0)",
              "circle-stroke-color": "#2ef2ff",
              "circle-stroke-width": 3,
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
      if (!new URLSearchParams(window.location.search).get("p")) {
        m.fitBounds(ENQUADRAMENTO_INICIAL, { padding: folgaInicial(), animate: false });
      }
      const imagens = await Promise.all(
        imagensDosMarcadores().map(async ([nome, img]) => [nome, await img] as const),
      );
      for (const [nome, img] of imagens) if (!m.hasImage(nome)) m.addImage(nome, img, { pixelRatio: 2 });
      setPronto(true);
    });

    m.on("click", async (e) => {
      const [f] = m.queryRenderedFeatures(e.point, { layers: ["clusters", "pontos"] });
      if (!f) return aoSelecionar.current(null);
      if (f.layer.id === "clusters") {
        const zoom = await (m.getSource("pontos") as GeoJSONSource).getClusterExpansionZoom(f.properties.cluster_id);
        m.easeTo({ center: (f.geometry as GeoJSON.Point).coordinates as [number, number], zoom: zoom + 0.3 });
      } else {
        aoSelecionar.current(String(f.properties.id));
      }
    });
    for (const camada of ["clusters", "pontos"]) {
      m.on("mouseenter", camada, () => (m.getCanvas().style.cursor = "pointer"));
      m.on("mouseleave", camada, () => (m.getCanvas().style.cursor = ""));
    }

    return () => {
      m.remove();
      mapa.current = null;
    };
  }, []);

  // Atualiza os pontos visíveis (filtros, busca, achados)
  useEffect(() => {
    if (!pronto) return;
    (mapa.current?.getSource("pontos") as GeoJSONSource | undefined)?.setData(paraGeoJSON(pontos, achados));
  }, [pronto, pontos, achados]);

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

  return <div ref={container} className="mapa" aria-label="Mapa interativo de Leonida" />;
});
