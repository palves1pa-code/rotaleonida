"use client";
// "Comprei e não liberou": abre o WhatsApp do suporte com a mensagem pronta (e-mail da conta já vai junto).
import { MessageCircle } from "lucide-react";
import { linkSuporte } from "@/lib/site";
import { useConta } from "@/lib/nuvem";
import { evento } from "@/lib/eventos";
import { useT } from "@/lib/idioma";

export function BotaoSuporte({ className = "passe-suporte" }: { className?: string }) {
  const t = useT();
  const conta = useConta();
  const email = conta.usuario?.email;
  const msg = email
    ? t("Olá! Comprei o Passe Leonida e não liberou. Meu login no site é {email}. Vou mandar o comprovante aqui.", { email })
    : t("Olá! Comprei o Passe Leonida e não liberou. Vou mandar o comprovante e o e-mail que usei para entrar no site.");
  return (
    <a className={className} href={linkSuporte(msg)} target="_blank" rel="noopener noreferrer" onClick={() => evento("passe_suporte")}>
      <MessageCircle size={16} aria-hidden /> {t("Comprei e não liberou? Fale com a gente")}
    </a>
  );
}
