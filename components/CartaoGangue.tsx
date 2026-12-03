"use client";

import { ExternalLink, X } from "lucide-react";
import { useT } from "@/lib/idioma";

export interface Gangue {
  id: string;
  nome: string;
  area: string;
  descricao: string;
  fonteOficial: boolean;
}

export function CartaoGangue({ gangue: g, onFechar }: { gangue: Gangue; onFechar(): void }) {
  const t = useT();
  return (
    <article className="cartao" aria-label={g.nome}>
      <button className="icone-btn cartao-fechar" onClick={onFechar} aria-label={t("Fechar")}>
        <X size={20} />
      </button>
      <span className="rotulo-placa">{t("Território de gangue")}</span>
      <h2>{g.nome}</h2>
      <p className="cartao-local rotulo-placa">{g.area}</p>
      <p>{g.descricao}</p>
      {!g.fonteOficial && (
        <p className="aviso-dados">{t("Informação da comunidade (GTA Wiki), ainda sem fonte oficial citada.")}</p>
      )}
      <p className="cartao-rodape">
        {t("Fonte:")}{" "}
        <a href="https://gta.fandom.com/wiki/Gangs_in_GTA_VI" target="_blank" rel="noopener noreferrer">
          GTA Wiki <ExternalLink size={11} aria-hidden />
        </a>{" "}
        (CC BY-SA){g.fonteOficial ? t(", com base na Rockstar Games") : ""}. {t("Área: polígonos do gtadb.org (CC BY 4.0).")}
      </p>
    </article>
  );
}
