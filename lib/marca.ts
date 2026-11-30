// Tokens da marca para código que não lê CSS (MapLibre, metadados).
// Fonte única: brand/tokens/tokens.json (mesmos valores de brand/tokens/tokens.css).
import tokens from "@/brand/tokens/tokens.json";

export const COR = tokens.color;

/** Caminhos públicos dos ativos de /brand (copiados por scripts/copiar-marca.mjs) */
export const MARCA = {
  logoHorizontalEscuro: "/marca/logo/rota-leonida-horizontal-fundo-escuro.svg",
  logoPlaca: "/marca/logo/rota-leonida-placa.svg",
  heroPorDoSol: "/marca/logo/rota-leonida-placa-por-do-sol.svg",
  og: "/marca/social/og-image.png",
  marcador: {
    padrao: "/marca/markers/marcador-padrao.svg",
    achado: "/marca/markers/marcador-achado.svg",
    destaque: "/marca/markers/marcador-destaque.svg",
    premium: "/marca/markers/marcador-premium.svg",
  },
};

/** Textos legais exatamente como em brand/BRAND.md */
export const AVISO_LEGAL =
  "Projeto de fã, sem vínculo com a Rockstar Games ou a Take-Two Interactive. Grand Theft Auto e GTA são marcas registradas da Take-Two Interactive.";
export const CREDITO_MAPA = "Mapa e pontos de referência: GTA VI Mapping Community / gtadb.org (CC BY 4.0)";
