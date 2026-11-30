// Utilitários geométricos em coordenadas do jogo (x para leste, y para norte).

export function dentro(x, y, pts) {
  let ok = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ok = !ok;
  }
  return ok;
}

export function area(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  return Math.abs(a / 2);
}

export function centroide(pts) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const f = pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    a += f;
    cx += (pts[j][0] + pts[i][0]) * f;
    cy += (pts[j][1] + pts[i][1]) * f;
  }
  return a ? [cx / (3 * a), cy / (3 * a)] : pts[0];
}

function distSegmento(px, py, [ax, ay], [bx, by]) {
  let dx = bx - ax, dy = by - ay;
  if (dx || dy) {
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    ax += t * dx;
    ay += t * dy;
  }
  return Math.hypot(px - ax, py - ay);
}

/** Distância com sinal até a borda (positiva dentro) */
function distBorda(x, y, pts) {
  let m = Infinity;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) m = Math.min(m, distSegmento(x, y, pts[i], pts[j]));
  return dentro(x, y, pts) ? m : -m;
}

/**
 * "Polo de inacessibilidade": ponto interno mais distante das bordas (algoritmo polylabel).
 * É onde o nome de uma área fica melhor, mesmo em formatos de "U" ou ilhas compridas.
 */
export function polylabel(pts, precisao = 20) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const tam = Math.min(x1 - x0, y1 - y0);
  if (!tam) return [x0, y0];
  const celula = (x, y, h) => ({ x, y, h, d: distBorda(x, y, pts), max: distBorda(x, y, pts) + h * Math.SQRT2 });
  const fila = [];
  for (let x = x0; x < x1; x += tam) for (let y = y0; y < y1; y += tam) fila.push(celula(x + tam / 2, y + tam / 2, tam / 2));
  const [cx, cy] = centroide(pts);
  let melhor = celula(cx, cy, 0);
  while (fila.length) {
    fila.sort((a, b) => a.max - b.max);
    const c = fila.pop();
    if (c.d > melhor.d) melhor = c;
    if (c.max - melhor.d <= precisao) continue;
    const h = c.h / 2;
    fila.push(celula(c.x - h, c.y - h, h), celula(c.x + h, c.y - h, h), celula(c.x - h, c.y + h, h), celula(c.x + h, c.y + h, h));
  }
  return [melhor.x, melhor.y];
}
