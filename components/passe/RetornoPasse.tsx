"use client";
// Volta do checkout (Mercado Pago ou Stripe): confere o pagamento e mostra se o Passe foi liberado.
// Pix pode ficar "pendente" alguns instantes: conferimos de novo a cada 5 s por 2 minutos.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Crown, Loader2, Map } from "lucide-react";
import { confirmarPasse, entrarComGoogle, useConta } from "@/lib/nuvem";
import { useTemPasseComprado } from "@/lib/passe";
import { useT } from "@/lib/idioma";
import { BotaoSuporte } from "./BotaoSuporte";

type Fase = "conferindo" | "ativo" | "pendente" | "falhou" | "sem-login";

export function RetornoPasse() {
  const t = useT();
  const conta = useConta();
  const jaTinha = useTemPasseComprado();
  const [fase, setFase] = useState<Fase>("conferindo");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // Mercado Pago volta com payment_id/collection_id; Stripe, com a sessão (cs_...)
    const pagamento = q.get("payment_id") ?? q.get("collection_id") ?? q.get("sessao");
    const resultado = q.get("resultado");
    let tentativas = 0;
    let parar = false;
    let timer: ReturnType<typeof setTimeout>;
    const conferir = async () => {
      const r = await confirmarPasse(pagamento && pagamento !== "null" ? pagamento : null);
      if (parar) return;
      if (r === null) {
        // Sessão ainda carregando: tenta de novo; sem login depois de alguns segundos
        if (++tentativas > 4) return setFase("sem-login");
        timer = setTimeout(conferir, 1500);
        return;
      }
      if (r.ativo) return setFase("ativo");
      if (resultado === "falhou" || resultado === "cancelado" || r.status === "rejected" || r.status === "cancelled") return setFase("falhou");
      setFase("pendente");
      if (++tentativas < 28) timer = setTimeout(conferir, 5000);
    };
    conferir();
    return () => {
      parar = true;
      clearTimeout(timer);
    };
  }, [conta.usuario?.id]);

  const ativo = fase === "ativo" || jaTinha;
  return (
    <section className="passe-retorno">
      <span className="rotulo-placa">Passe Leonida</span>
      {ativo ? (
        <>
          <h1>
            <Crown aria-hidden /> {t("Passe liberado!")}
          </h1>
          <p>{t("Obrigado por apoiar a Rota Leonida. Tudo do Passe já está liberado na sua conta, em qualquer aparelho em que você entrar com o Google.")}</p>
        </>
      ) : fase === "conferindo" ? (
        <>
          <h1>
            <Loader2 className="girando" aria-hidden /> {t("Conferindo o pagamento…")}
          </h1>
        </>
      ) : fase === "pendente" ? (
        <>
          <h1>{t("Pagamento em análise")}</h1>
          <p>
            {t("Assim que o Mercado Pago confirmar, o Passe libera sozinho. No Pix isso leva poucos segundos; pode deixar esta página aberta.")}
          </p>
          <BotaoSuporte />
        </>
      ) : fase === "falhou" ? (
        <>
          <h1>{t("O pagamento não foi concluído")}</h1>
          <p>{t("Nada foi cobrado. Você pode tentar de novo pelo botão do Passe no mapa.")}</p>
          <BotaoSuporte />
        </>
      ) : (
        <>
          <h1>{t("Entre com o Google para ver seu Passe")}</h1>
          <p>{t("O Passe fica na conta Google usada na compra.")}</p>
          <button className="btn btn-principal" onClick={() => entrarComGoogle()}>
            {t("Entrar com o Google")}
          </button>
        </>
      )}
      <p>
        <Link prefetch={false} href="/" className="btn btn-principal">
          <Map size={18} aria-hidden /> {t("Abrir o mapa")}
        </Link>
      </p>
    </section>
  );
}
