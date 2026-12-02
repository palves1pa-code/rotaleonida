// Medição de audiência.
// - Vercel Web Analytics: visitas, páginas, origem (Google, redes) e país, sem cookies. Ligar em Vercel > Analytics.
// - Microsoft Clarity (opcional): mapa de cliques e rolagem. Só carrega se NEXT_PUBLIC_CLARITY_ID estiver definido.
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";

const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();

export function Rastreio() {
  return (
    <>
      <Analytics />
      {CLARITY && /^[a-z0-9]+$/i.test(CLARITY) && (
        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY}");`}
        </Script>
      )}
    </>
  );
}
