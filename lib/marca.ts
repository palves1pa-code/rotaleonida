// Tokens da marca para código que não lê CSS (MapLibre, metadados).
// Fonte única: public/brand/tokens/tokens.json (identidade v3, Vice City rosa; mesmos valores de tokens.css).
import tokens from "@/public/brand/tokens/tokens.json";

export const COR = tokens.color;

/** Caminhos públicos dos ativos da marca (pasta public/brand, servida em /brand) */
export const MARCA = {
  /** a placa com neon (logo principal) */
  logoEscuro: "/brand/logo/rota-leonida-placa.svg",
  /** placa sem a linha "SAÍDA 6" (barra de cima, espaços apertados) */
  logoCompactoEscuro: "/brand/logo/rota-leonida-placa-compacta.svg",
  /** placa sem neon (fundos claros) */
  logoSemNeon: "/brand/logo/rota-leonida-placa-sem-neon.svg",
  cabecalhoMenu: "/brand/elements/cabecalho-menu-com-placa@2x.webp",
  cabecalhoMenuSemPlaca: "/brand/elements/cabecalho-menu@2x.webp",
  cabecalhoLargo: "/brand/elements/cabecalho-largo@2x.webp",
  cabecalhoLargoComPlaca: "/brand/elements/cabecalho-largo-com-placa@2x.webp",
  predios: "/brand/elements/predios-art-deco.svg",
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
