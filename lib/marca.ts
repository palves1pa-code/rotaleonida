// Tokens da marca para código que não lê CSS (MapLibre, metadados).
// Fonte única: public/brand/tokens/tokens.json (identidade v2; mesmos valores de tokens.css).
import tokens from "@/public/brand/tokens/tokens.json";

export const COR = tokens.color;

/** Caminhos públicos dos ativos da marca (pasta public/brand, servida em /brand) */
export const MARCA = {
  logoEscuro: "/brand/logo/rota-leonida-logo-fundo-escuro.svg",
  logoCompactoEscuro: "/brand/logo/rota-leonida-logo-compacto-fundo-escuro.svg",
  cabecalhoMenu: "/brand/elements/cabecalho-menu.svg",
  cabecalhoLargo: "/brand/elements/cabecalho-largo.svg",
  coqueiroA: "/brand/elements/coqueiro-a.svg",
  coqueiroB: "/brand/elements/coqueiro-b.svg",
  og: "/brand/social/og-image.jpg",
  marcador: {
    padrao: "/brand/markers/marcador-padrao.svg",
    achado: "/brand/markers/marcador-achado.svg",
    destaque: "/brand/markers/marcador-destaque.svg",
    premium: "/brand/markers/marcador-premium.svg",
  },
};

/** Textos legais exatamente como em public/brand/BRAND.md */
export const AVISO_LEGAL =
  "Projeto de fã, sem vínculo com a Rockstar Games ou a Take-Two Interactive. Grand Theft Auto e GTA são marcas registradas da Take-Two Interactive.";
export const CREDITO_MAPA = "Mapa e pontos de referência: GTA VI Mapping Community / gtadb.org (CC BY 4.0)";
