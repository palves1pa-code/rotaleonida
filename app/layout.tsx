import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "@/public/brand/tokens/tokens.css";
import "@/public/brand/tokens/components.css";
import { COR, MARCA } from "@/lib/marca";
import { Rastreio } from "@/components/Rastreio";
import { Novidades } from "@/components/ajuda/Novidades";
import { Tutorial } from "@/components/ajuda/Tutorial";
import { FaixaPrevia, FaixaTeste, Paywall } from "@/components/Paywall";
import { FaixaLiberado } from "@/components/passe/Liberado";
import { Gatilhos } from "@/components/conversao/Gatilhos";
import { ConviteEnquete } from "@/components/enquete/ConviteEnquete";
import { AvisoPendencias } from "@/components/admin/AvisoPendencias";
import { PONTOS } from "@/lib/dados";
import { SITE } from "@/lib/site";
import "./globals.css";

// Ligadas a --rl-font-display e --rl-font-body em globals.css
const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "800"],
  style: ["normal", "italic"],
  variable: "--rl-fonte-display-carregada",
  display: "swap",
});
const corpo = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--rl-fonte-corpo-carregada",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Rota Leonida: mapa interativo de Leonida em português",
    template: "%s · Rota Leonida",
  },
  description: SITE.descricao,
  applicationName: SITE.nome,
  keywords: ["mapa GTA 6", "mapa GTA VI", "Leonida", "Vice City", "mapa interativo", "GTA 6 em português"],
  icons: {
    icon: [
      { url: "/brand/icon/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/brand/icon/png/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.nome,
    title: "Rota Leonida: mapa interativo de Leonida em português",
    description: SITE.descricao,
    images: [{ url: MARCA.og, width: 1200, height: 630, alt: "Rota Leonida: mapa de Leonida em português, com pôr do sol e coqueiros" }],
  },
  twitter: { card: "summary_large_image", images: [MARCA.og] },
  alternates: { canonical: "/" },
  // Google Search Console: código do método "Tag HTML" em NEXT_PUBLIC_GOOGLE_VERIFICACAO
  verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICACAO ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICACAO } : undefined,
};

export const viewport: Viewport = {
  themeColor: COR.noite,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${corpo.variable}`}>
      <body>
        {children}
        <Paywall
          locais={PONTOS.length}
          carros={PONTOS.filter((p) => ["veiculos-raros", "veiculos-randy", "veiculos-moses"].includes(p.categoria)).length}
          lendarias={PONTOS.filter((p) => p.categoria === "armas-unicas").length}
        />
        <FaixaPrevia />
        <FaixaTeste />
        <FaixaLiberado />
        <Gatilhos locais={PONTOS.length} />
        <ConviteEnquete />
        <AvisoPendencias />
        <Novidades />
        <Tutorial />
        <Rastreio />
      </body>
    </html>
  );
}
