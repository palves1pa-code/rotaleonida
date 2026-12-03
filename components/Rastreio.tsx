// Medição de audiência.
// - Vercel Web Analytics: visitas, páginas, origem (Google, redes) e país, sem cookies. Ligar em Vercel > Analytics.
// - Microsoft Clarity: mapa de cliques, rolagem e gravação das sessões. O id do <Script> NÃO pode ser "clarity":
//   o navegador cria window.clarity apontando para o elemento e o Clarity nunca inicia. O ID do projeto é público (vai no HTML);
//   NEXT_PUBLIC_CLARITY_ID troca o projeto, se um dia for preciso.
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";

const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID?.trim() || "zncanv425z";

export function Rastreio() {
  return (
    <>
      <Analytics />
      {CLARITY && /^[a-z0-9]+$/i.test(CLARITY) && (
        <Script id="ms-clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY}");`}
        </Script>
      )}
    </>
  );
}
