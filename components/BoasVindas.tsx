"use client";

import { useEffect, useState } from "react";
import { Map } from "lucide-react";
import { formatarNumero } from "@/lib/texto";
import { AVISO_LEGAL } from "@/lib/site";
import { HeroLeonida } from "./marca/HeroLeonida";
import { useT } from "@/lib/idioma";

const CHAVE = "rotaleonida:boas-vindas:v1";

/** Hero da home: aparece na primeira visita, por cima do mapa */
export function BoasVindas({ totalPontos }: { totalPontos: number }) {
  const t = useT();
  const [aberta, setAberta] = useState(false);

  useEffect(() => {
    try {
      const jaViu = localStorage.getItem(CHAVE);
      const q = new URLSearchParams(window.location.search);
      const linkDireto = q.has("p") || q.has("rota") || q.has("marcar");
      if (!jaViu && !linkDireto) setAberta(true);
    } catch {
      /* sem armazenamento: não mostra */
    }
  }, []);

  if (!aberta) return null;
  const fechar = () => {
    try {
      localStorage.setItem(CHAVE, "1");
    } catch {}
    setAberta(false);
  };

  return (
    <div className="boas-vindas" role="dialog" aria-modal="true" aria-labelledby="boas-vindas-titulo">
      <div className="boas-vindas-caixa">
        <HeroLeonida prioridade comPlaca />
        <div className="boas-vindas-texto">
          <span className="rotulo-placa">{t("Saída 6 · Vice City")}</span>
          <h1 id="boas-vindas-titulo">{t("O mapa de Leonida, em português")}</h1>
          <p>
            {t(
              "{n} lugares para achar: hotéis, lojas, restaurantes, pontos turísticos e o prédio real da Flórida que inspirou cada um. Marque o que já encontrou e acompanhe seu progresso.",
              { n: formatarNumero(totalPontos) },
            )}
          </p>
          <button className="btn btn-principal" onClick={fechar} autoFocus>
            <Map size={20} aria-hidden /> {t("Explorar o mapa")}
          </button>
          <small>{t(AVISO_LEGAL)}</small>
        </div>
      </div>
    </div>
  );
}
