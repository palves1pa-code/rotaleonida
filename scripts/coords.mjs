// Mesma fórmula de lib/coords.ts: mundo do jogo (32768 unidades, centro 0,0) = mundo Web Mercator.
const MUNDO = 32768;
const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;

export function jogoParaLngLat(x, y) {
  const u = (x + MUNDO / 2) / MUNDO;
  const v = (MUNDO / 2 - y) / MUNDO;
  const lng = u * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) * 180) / Math.PI;
  return [round(lng, 6), round(lat, 6)];
}
