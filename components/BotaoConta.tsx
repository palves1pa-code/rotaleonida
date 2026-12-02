"use client";

import { useEffect, useRef, useState } from "react";
import { CloudOff, LogOut, RefreshCw, Trash2, UserRound } from "lucide-react";
import { apagarDadosDaNuvem, entrarComGoogle, iniciarConta, loginDisponivel, sair, useConta } from "@/lib/nuvem";

/** Botão de conta (login com Google). Some se o login não estiver configurado. */
export function BotaoConta() {
  const { usuario, status } = useConta();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => iniciarConta(), []);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => !caixa.current?.contains(e.target as Node) && setAberto(false);
    document.addEventListener("click", fora);
    return () => document.removeEventListener("click", fora);
  }, [aberto]);
  if (!loginDisponivel()) return null;

  if (!usuario) {
    return (
      <button className="icone-btn topo-sobre" onClick={() => entrarComGoogle()} aria-label="Entrar com Google" title="Entrar com Google">
        <UserRound size={20} />
      </button>
    );
  }
  const meta = usuario.user_metadata ?? {};
  const nome: string = meta.full_name || meta.name || usuario.email || "Minha conta";
  const foto: string | undefined = meta.avatar_url || meta.picture;
  return (
    <div className="conta" ref={caixa}>
      <button className="icone-btn conta-btn" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} aria-label={`Conta: ${nome}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {foto ? <img src={foto} alt="" referrerPolicy="no-referrer" /> : <span>{nome.slice(0, 1).toUpperCase()}</span>}
        {status === "sincronizando" && <i className="conta-status sinc" />}
        {status === "erro" && <i className="conta-status erro" />}
      </button>
      {aberto && (
        <div className="conta-menu" role="menu">
          <b>{nome}</b>
          {usuario.email && <small>{usuario.email}</small>}
          <p className="dica">
            {status === "erro" ? (
              <>
                <CloudOff size={14} aria-hidden /> Não deu para sincronizar agora. Seu progresso segue salvo no aparelho.
              </>
            ) : status === "sincronizando" ? (
              <>
                <RefreshCw size={14} aria-hidden /> Sincronizando…
              </>
            ) : (
              "Progresso salvo na nuvem: achados, missões, favoritos, pinos e arsenais."
            )}
          </p>
          <button className="chip" role="menuitem" onClick={() => sair().then(() => setAberto(false))}>
            <LogOut size={16} aria-hidden /> Sair
          </button>
          <button
            className="chip chip-perigo"
            role="menuitem"
            onClick={() => {
              if (!window.confirm("Apagar todo o progresso salvo na nuvem? O que está neste aparelho continua aqui.")) return;
              apagarDadosDaNuvem()
                .then(() => setAberto(false))
                .catch(() => window.alert("Não deu para apagar agora. Tente de novo em instantes."));
            }}
          >
            <Trash2 size={16} aria-hidden /> Apagar meus dados da nuvem
          </button>
          <a className="dica" href="/privacidade">
            Política de Privacidade
          </a>
        </div>
      )}
    </div>
  );
}

/** Convite discreto para entrar (painel do mapa) */
export function ConviteConta() {
  const { usuario } = useConta();
  if (!loginDisponivel() || usuario) return null;
  return (
    <p className="convite-conta">
      <button className="link-convite" onClick={() => entrarComGoogle()}>
        Entre com Google
      </button>{" "}
      para salvar seu progresso e usar em qualquer aparelho.
    </p>
  );
}
