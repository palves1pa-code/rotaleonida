"use client";
// Aviso só para o admin: quantas sugestões, looks, posts do Flagra e denúncias esperam moderação.
// Conta pela função admin_pendencias() do Supabase (só números). Mostra um selo flutuante, põe o número
// no título da aba e, se o navegador permitir, solta uma notificação quando aparece coisa nova.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, X } from "lucide-react";
import { clienteSupabase, useConta } from "@/lib/nuvem";

type Contagem = { sugestoes: number; looks: number; flagra: number; denuncias: number };
const CHAVE_VISTO = "rotaleonida:pendencias-vistas";
const INTERVALO = 120_000;

const total = (c: Contagem | null) => (c ? c.sugestoes + c.looks + c.flagra + c.denuncias : 0);

function resumo(c: Contagem) {
  const partes: string[] = [];
  if (c.flagra) partes.push(`${c.flagra} no Flagra`);
  if (c.sugestoes) partes.push(`${c.sugestoes} ${c.sugestoes === 1 ? "sugestão" : "sugestões"}`);
  if (c.looks) partes.push(`${c.looks} ${c.looks === 1 ? "look" : "looks"}`);
  if (c.denuncias) partes.push(`${c.denuncias} ${c.denuncias === 1 ? "denúncia" : "denúncias"}`);
  return partes.join(" · ");
}

export function AvisoPendencias() {
  const { usuario } = useConta();
  const caminho = usePathname() ?? "";
  const [cont, setCont] = useState<Contagem | null>(null);
  const [fechado, setFechado] = useState(false);
  const anterior = useRef<number | null>(null);

  const buscar = useCallback(async () => {
    const sb = clienteSupabase();
    if (!sb || document.visibilityState === "hidden") return;
    const { data, error } = await sb.rpc("admin_pendencias");
    if (error || !data) return setCont(null);
    const c = data as Contagem;
    const n = total(c);
    let visto = 0;
    try {
      visto = Number(localStorage.getItem(CHAVE_VISTO) ?? 0);
    } catch {}
    // notificação do navegador só quando o número sobe além do que você já viu
    if (n > visto && anterior.current !== null && n > anterior.current && "Notification" in window && Notification.permission === "granted") {
      new Notification("Rota Leonida: tem coisa para moderar", { body: resumo(c), icon: "/brand/icon/png/icon-192.png", tag: "rl-pendencias" });
    }
    if (n > (anterior.current ?? 0)) setFechado(false);
    anterior.current = n;
    setCont(c);
  }, []);

  useEffect(() => {
    if (!usuario) {
      setCont(null);
      anterior.current = null;
      return;
    }
    buscar();
    const id = setInterval(buscar, INTERVALO);
    const aoVoltar = () => document.visibilityState === "visible" && buscar();
    document.addEventListener("visibilitychange", aoVoltar);
    window.addEventListener("rl:pendencias", buscar);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", aoVoltar);
      window.removeEventListener("rl:pendencias", buscar);
    };
  }, [usuario, buscar]);

  const n = total(cont);

  // número no título da aba, como as redes sociais fazem
  useEffect(() => {
    const limpo = document.title.replace(/^\(\d+\) /, "");
    document.title = n > 0 ? `(${n}) ${limpo}` : limpo;
  }, [n, caminho]);

  if (!cont || n === 0 || fechado || caminho.startsWith("/admin")) return null;

  const fechar = () => {
    setFechado(true);
    try {
      localStorage.setItem(CHAVE_VISTO, String(n));
    } catch {}
  };

  return (
    <div className="aviso-pend" role="status">
      <Link prefetch={false} href="/admin" className="aviso-pend__link">
        <Bell size={16} aria-hidden />
        <b>{n}</b>
        <span>{n === 1 ? "pendência" : "pendências"}: {resumo(cont)}</span>
      </Link>
      <button type="button" className="aviso-pend__x" onClick={fechar} aria-label="Esconder aviso">
        <X size={14} aria-hidden />
      </button>
    </div>
  );
}

/** Botão para o admin ligar as notificações do navegador */
export function LigarNotificacoes() {
  const [estado, setEstado] = useState<NotificationPermission | "sem-suporte" | null>(null);
  useEffect(() => setEstado("Notification" in window ? Notification.permission : "sem-suporte"), []);
  if (!estado || estado === "sem-suporte") return null;
  if (estado === "granted") return <small className="dica">Notificações do navegador ligadas: você recebe um aviso quando chegar coisa nova (com o site aberto em alguma aba).</small>;
  if (estado === "denied") return <small className="dica">Notificações bloqueadas no navegador. Libere nas configurações do site para receber avisos.</small>;
  return (
    <button type="button" className="chip" onClick={async () => setEstado(await Notification.requestPermission())}>
      <Bell size={14} aria-hidden /> Ligar notificações de pendências
    </button>
  );
}
