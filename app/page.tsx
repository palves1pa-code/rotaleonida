import type { Metadata } from "next";
import { AppMapa } from "@/components/AppMapa";
import { BoasVindas } from "@/components/BoasVindas";
import { JsonLd } from "@/components/JsonLd";
import { PONTOS } from "@/lib/dados";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/", languages: { "pt-BR": "/", en: "/en" } } };

export default function Inicio() {
  return (
    <>
      <JsonLd
        dados={[
          { "@type": "WebSite", name: SITE.nome, alternateName: "Rota Leonida GTA 6", url: SITE.url, inLanguage: ["pt-BR", "en"], description: SITE.descricao },
          { "@type": "Organization", name: SITE.nome, url: SITE.url, logo: `${SITE.url}/brand/icon/png/icon-512.png` },
        ]}
      />
      <h1 className="so-leitor">Rota Leonida: mapa interativo de Leonida em português</h1>
      <AppMapa />
      <BoasVindas totalPontos={PONTOS.length} />
    </>
  );
}
