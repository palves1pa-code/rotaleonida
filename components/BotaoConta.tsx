"use client";

import { useEffect, useRef, useState } from "react";
import { CloudOff, Crown, Gift, LogOut, RefreshCw, Smartphone, Trash2, UserRound } from "lucide-react";
import { passe, useBloqueado } from "@/lib/passe";
import { apagarDadosDaNuvem, entrarComGoogle, iniciarConta, loginDisponivel, sair, useConta } from "@/lib/nuvem";
import { useT } from "@/lib/idioma";

/** Botão de conta (login com Google). Some se o login não estiver configurado. */
export function BotaoConta() {
  const t = useT();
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
      <button className="icone-btn topo-sobre" onClick={() => entrarComGoogle()} aria-label={t("Entrar com Google")} title={t("Entrar com Google")}>
        <UserRound size={20} />
      </button>
    );
  }
  const meta = usuario.user_metadata ?? {};
  const nome: string = meta.full_name || meta.name || usuario.email || t("Minha conta");
  const foto: string | undefined = meta.avatar_url || meta.picture;
  return (
    <div className="conta" ref={caixa}>
      <button className="icone-btn conta-btn" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} aria-label={t("Conta: {nome}", { nome })}>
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
                <CloudOff size={14} aria-hidden /> {t("Não deu para sincronizar agora. Seu progresso segue salvo no aparelho.")}
              </>
            ) : status === "local" ? (
              <>
                <Smartphone size={14} aria-hidden /> {t("Seu progresso fica salvo só neste aparelho. Com o Passe, ele vai para a nuvem e vale em qualquer aparelho.")}
              </>
            ) : status === "sincronizando" ? (
              <>
                <RefreshCw size={14} aria-hidden /> {t("Sincronizando…")}
              </>
            ) : (
              t("Progresso salvo na nuvem: achados, missões, favoritos, pinos e arsenais.")
            )}
          </p>
          {status === "local" && (
            <button
              className="btn btn-principal"
              role="menuitem"
              onClick={() => {
                setAberto(false);
                passe.abrir("progresso");
              }}
            >
              <Crown size={16} aria-hidden /> {t("Salvar na nuvem com o Passe")}
            </button>
          )}
          <a className="chip" role="menuitem" href="/indicar">
            <Gift size={16} aria-hidden /> {t("Indique e ganhe o Passe")}
          </a>
          <button className="chip" role="menuitem" onClick={() => sair().then(() => setAberto(false))}>
            <LogOut size={16} aria-hidden /> {t("Sair")}
          </button>
          <button
            className="chip chip-perigo"
            role="menuitem"
            onClick={() => {
              if (!window.confirm(t("Apagar todo o progresso salvo na nuvem? O que está neste aparelho continua aqui."))) return;
              apagarDadosDaNuvem()
                .then(() => setAberto(false))
                .catch(() => window.alert(t("Não deu para apagar agora. Tente de novo em instantes.")));
            }}
          >
            <Trash2 size={16} aria-hidden /> {t("Apagar meus dados da nuvem")}
          </button>
          <a className="dica" href="/privacidade">
            {t("Política de Privacidade")}
          </a>
        </div>
      )}
    </div>
  );
}

/** Convite discreto para entrar (painel do mapa) */
export function ConviteConta() {
  const { usuario } = useConta();
  const t = useT();
  const bloqueado = useBloqueado();
  // sem o Passe o progresso não vai para a nuvem: o cartão do Passe já faz o convite
  if (!loginDisponivel() || usuario || bloqueado) return null;
  return (
    <p className="convite-conta">
      <button className="link-convite" onClick={() => entrarComGoogle()}>
        {t("Entre com Google")}
      </button>{" "}
      {t("para salvar seu progresso e usar em qualquer aparelho.")}
    </p>
  );
}
