// Conversão entre coordenadas do jogo e o "mundo" Web Mercator usado pelo MapLibre.
//
// O gtadb desenha o mundo do GTA VI como um quadrado de 32768 x 32768 unidades com o
// centro em (0,0) e o eixo Y apontando para o norte. No zoom 0 do gtadb esse quadrado
// mede 1024 px (4 tiles de 256 px). Assim, o tile gtadb (z, col, linha) é exatamente o
// tile XYZ padrão (z + 2, col, linha), e basta tratar o quadrado do jogo como o mundo
// Mercator inteiro. (A mesma fórmula está em scripts/build-pontos.mjs.)

export const MUNDO = 32768;
export const ZOOM_OFFSET = 2;

export function jogoParaLngLat(x: number, y: number): [number, number] {
  const u = (x + MUNDO / 2) / MUNDO;
  const v = (MUNDO / 2 - y) / MUNDO;
  const lng = u * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) * 180) / Math.PI;
  return [lng, lat];
}

export function lngLatParaJogo(lng: number, lat: number): { x: number; y: number } {
  const u = (lng + 180) / 360;
  const rad = (lat * Math.PI) / 180;
  const v = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
  return { x: u * MUNDO - MUNDO / 2, y: MUNDO / 2 - v * MUNDO };
}

/** Fração (0..1) do mundo para lng/lat */
function fracaoParaLngLat(u: number, v: number): [number, number] {
  // limita ao quadrado do mundo (Mercator vai só até ~85°)
  u = Math.min(1, Math.max(0, u));
  v = Math.min(0.995, Math.max(0.005, v));
  return [u * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) * 180) / Math.PI];
}

// Área coberta pelo tileset "day" no zoom 6 do gtadb: colunas 34..167, linhas 34..206 (de 256).
const COL0 = 34 / 256, COL1 = 168 / 256, LIN0 = 34 / 256, LIN1 = 207 / 256;
const MARGEM = 0.12; // folga de oceano: em tela vertical o limite não pode forçar zoom

/** [[oeste, sul], [leste, norte]] — limite de arraste do mapa */
export const LIMITES: [[number, number], [number, number]] = [
  fracaoParaLngLat(COL0 - MARGEM, LIN1 + MARGEM),
  fracaoParaLngLat(COL1 + MARGEM, LIN0 - MARGEM),
];

/** Enquadramento inicial: Leonida inteira (sem o oceano das bordas) */
export const ENQUADRAMENTO_INICIAL: [[number, number], [number, number]] = [
  jogoParaLngLat(-10000, -8600),
  jogoParaLngLat(3400, 9200),
];
