import type { Metadata, Viewport } from "next";
import { Audiowide, Inter, Mr_Dafoe } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });
const audiowide = Audiowide({ subsets: ["latin"], weight: "400", variable: "--fonte-titulo", display: "swap" });
const dafoe = Mr_Dafoe({ subsets: ["latin"], weight: "400", variable: "--fonte-neon", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Rota Leonida: mapa interativo de Leonida em português",
    template: "%s · Rota Leonida",
  },
  description: SITE.descricao,
  applicationName: SITE.nome,
  keywords: ["mapa GTA 6", "mapa GTA VI", "Leonida", "Vice City", "mapa interativo", "GTA 6 em português"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.nome,
    title: "Rota Leonida: mapa interativo de Leonida em português",
    description: SITE.descricao,
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#0d0618",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${audiowide.variable} ${dafoe.variable}`}>
      <body>{children}</body>
    </html>
  );
}
