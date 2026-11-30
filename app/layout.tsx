import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "@/brand/tokens/tokens.css";
import { COR, MARCA } from "@/lib/marca";
import { SITE } from "@/lib/site";
import "./globals.css";

// Ligadas a --rl-font-display e --rl-font-body em globals.css
const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "800"],
  variable: "--rl-fonte-display-carregada",
  display: "swap",
});
const corpo = Barlow({
  subsets: ["latin"],
  weight: ["400", "600"],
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
      { url: "/marca/icon/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/marca/icon/png/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.nome,
    title: "Rota Leonida: mapa interativo de Leonida em português",
    description: SITE.descricao,
    images: [{ url: MARCA.og, width: 1200, height: 630, alt: "Rota Leonida: placa verde de rodovia sobre o pôr do sol" }],
  },
  twitter: { card: "summary_large_image", images: [MARCA.og] },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: COR.asfalto,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${corpo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
