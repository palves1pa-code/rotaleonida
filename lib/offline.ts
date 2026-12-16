"use client";
// Uso como segunda tela: service worker, mapa salvo no aparelho e tela sempre ligada.
import { useEffect, useRef, useState } from "react";
import { TILES_URL } from "./site";

export const CACHE_MAPA = "rl-mapa-v1"; // mesmo nome de public/sw.js
/** Chave da cópia salva no cache (fixa, mesmo com o arquivo vindo do R2): o service worker procura por ela */
const CHAVE_MAPA = "/tiles/leonida.pmtiles";

export function registrarServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (location.hostname === "localhost" && !location.search.includes("sw=1")) return;
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

/** Mapa salvo para uso offline */
export function useMapaOffline() {
  const [estado, setEstado] = useState<"indisponivel" | "nao" | "baixando" | "sim" | "erro">("indisponivel");
  const [progresso, setProgresso] = useState(0);

  useEffect(() => {
    if (typeof caches === "undefined" || !("serviceWorker" in navigator)) return;
    caches
      .open(CACHE_MAPA)
      .then((c) => c.match(CHAVE_MAPA))
      .then((r) => setEstado(r ? "sim" : "nao"))
      .catch(() => setEstado("indisponivel"));
  }, []);

  async function baixar() {
    try {
      setEstado("baixando");
      const r = await fetch(TILES_URL);
      const total = Number(r.headers.get("content-length")) || 0;
      const leitor = r.body!.getReader();
      const partes: Uint8Array[] = [];
      let recebido = 0;
      for (;;) {
        const { done, value } = await leitor.read();
        if (done) break;
        partes.push(value);
        recebido += value.length;
        if (total) setProgresso(recebido / total);
      }
      const blob = new Blob(partes as BlobPart[]);
      await (await caches.open(CACHE_MAPA)).put(
        CHAVE_MAPA,
        new Response(blob, { headers: { "Content-Type": "application/octet-stream", "Content-Length": String(blob.size) } }),
      );
      navigator.serviceWorker.controller?.postMessage("mapa-mudou");
      setEstado("sim");
    } catch {
      setEstado("erro");
    }
  }

  async function remover() {
    await caches.delete(CACHE_MAPA);
    navigator.serviceWorker.controller?.postMessage("mapa-mudou");
    setEstado("nao");
  }

  return { estado, progresso, baixar, remover };
}

/** Mantém a tela ligada enquanto ativo (Wake Lock API) */
export function useTelaLigada() {
  const [ativo, setAtivo] = useState(false);
  // decidido só no navegador (evita diferença entre o HTML do servidor e o do cliente)
  const [suportado, setSuportado] = useState(false);
  const trava = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    setSuportado("wakeLock" in navigator);
    try {
      setAtivo(localStorage.getItem("rotaleonida:tela-ligada") === "1");
    } catch {}
  }, []);

  useEffect(() => {
    if (!suportado) return;
    let cancelado = false;
    const pedir = async () => {
      if (!ativo || document.visibilityState !== "visible") return;
      try {
        trava.current = await navigator.wakeLock.request("screen");
      } catch {
        /* bateria fraca ou sem permissão */
      }
    };
    const aoVoltar = () => !cancelado && pedir();
    pedir();
    document.addEventListener("visibilitychange", aoVoltar);
    try {
      localStorage.setItem("rotaleonida:tela-ligada", ativo ? "1" : "0");
    } catch {}
    return () => {
      cancelado = true;
      document.removeEventListener("visibilitychange", aoVoltar);
      trava.current?.release().catch(() => {});
      trava.current = null;
    };
  }, [ativo, suportado]);

  return { suportado, ativo, alternar: () => setAtivo((v) => !v) };
}

/** Instalar como app (PWA): Android/Chrome usam o pedido do navegador; iPhone mostra as instruções */
type PedidoInstalacao = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };
export function useInstalarApp() {
  const [pedido, setPedido] = useState<PedidoInstalacao | null>(null);
  const [instalado, setInstalado] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    setInstalado(window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const guardar = (e: Event) => {
      e.preventDefault();
      setPedido(e as PedidoInstalacao);
    };
    const pronto = () => setInstalado(true);
    window.addEventListener("beforeinstallprompt", guardar);
    window.addEventListener("appinstalled", pronto);
    return () => {
      window.removeEventListener("beforeinstallprompt", guardar);
      window.removeEventListener("appinstalled", pronto);
    };
  }, []);
  async function instalar() {
    if (!pedido) return;
    await pedido.prompt();
    const { outcome } = await pedido.userChoice;
    if (outcome === "accepted") setInstalado(true);
    setPedido(null);
  }
  return { instalado, podeInstalar: !!pedido, ios, instalar };
}
