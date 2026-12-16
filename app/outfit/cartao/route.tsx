// Cartão do outfit para compartilhar (Instagram, WhatsApp): peças com foto e preço, total e lojas.
// /outfit/cartao?n=<nome>&p=slug1,slug2
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { midia } from "@/lib/site";
import dados from "@/public/data/pecas.json";

type Bruta = [string, string | null, "J" | "L" | null, string, string | null, number | null, string | null];
const PECAS = new Map((dados.pecas as Bruta[]).map((p, i) => [p[3], { p, i }]));
const LOJAS = Object.values(dados.lojas as Record<string, { pecas: number[] }>);
const LARGURA = 1080;
const ALTURA = 1350;
const MAX = 8;

let logo: Promise<string> | null = null;
const logoBase64 = () =>
  (logo ??= readFile(join(process.cwd(), "public/brand/logo/rota-leonida-placa.png")).then((b) => `data:image/png;base64,${b.toString("base64")}`));

/** Foto da peça em PNG (o gerador de imagem não lê WebP) */
async function foto(id: string | null) {
  if (!id) return null;
  try {
    const r = await fetch(midia(`/pecas/g/${id}.webp`));
    if (!r.ok) return null;
    const png = await sharp(Buffer.from(await r.arrayBuffer())).resize(160, 160, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

const dolar = (n: number) => "$" + n.toLocaleString("en-US");

/** Menor número de lojas que vende tudo (guloso), como no montador */
function contarLojas(indices: number[]) {
  const resta = new Set(indices.filter((i) => LOJAS.some((l) => l.pecas.includes(i))));
  let n = 0;
  while (resta.size) {
    let melhor: number[] = [];
    for (const l of LOJAS) {
      const c = l.pecas.filter((i) => resta.has(i));
      if (c.length > melhor.length) melhor = c;
    }
    if (!melhor.length) break;
    melhor.forEach((i) => resta.delete(i));
    n++;
  }
  return n;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const nome = (url.searchParams.get("n") || "Meu outfit").slice(0, 40);
  const itens = (url.searchParams.get("p") ?? "")
    .split(",")
    .map((s) => PECAS.get(s))
    .filter((x): x is { p: Bruta; i: number } => !!x)
    .slice(0, 20);
  const total = itens.reduce((s, { p }) => s + (p[5] ?? 0), 0);
  const lojas = contarLojas(itens.map((x) => x.i));
  const quem = itens.find(({ p }) => p[2])?.p[2];
  const mostrar = itens.slice(0, MAX);
  const [src, fotos] = await Promise.all([logoBase64(), Promise.all(mostrar.map(({ p }) => foto(p[4])))]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "48px 56px",
          background: "radial-gradient(ellipse at 85% 105%, rgba(255,61,154,0.45), rgba(23,18,29,0) 60%), linear-gradient(165deg, #17121D 0%, #231B2B 55%, #3A1A3A 100%)",
          borderTop: "12px solid #FF8FB4",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={330} height={122} alt="" />
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 3, textTransform: "uppercase", color: "#FFC145" }}>
            {quem === "L" ? "Look da Lucia" : quem === "J" ? "Look do Jason" : "Outfit GTA 6"}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: nome.length > 24 ? 60 : 72, fontWeight: 800, lineHeight: 1.05, marginTop: 34 }}>{nome}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 34 }}>
          {mostrar.map(({ p }, k) => (
            <div
              key={p[3]}
              style={{
                width: 469,
                height: 150,
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "12px 16px",
                borderRadius: 18,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.14)",
              }}
            >
              {fotos[k] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fotos[k]!} width={120} height={120} alt="" style={{ borderRadius: 12, background: "rgba(255,255,255,0.08)" }} />
              ) : (
                <div style={{ width: 120, height: 120, borderRadius: 12, background: "rgba(255,255,255,0.08)" }} />
              )}
              <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 6 }}>
                <div style={{ display: "flex", fontSize: 24, fontWeight: 700, lineHeight: 1.15 }}>{p[0].length > 46 ? p[0].slice(0, 44) + "…" : p[0]}</div>
                <div style={{ display: "flex", fontSize: 26, color: "#FFC145", fontWeight: 800 }}>{p[5] != null ? dolar(p[5]) : "—"}</div>
              </div>
            </div>
          ))}
        </div>
        {itens.length > MAX && (
          <div style={{ display: "flex", fontSize: 26, color: "#FF8FB4", marginTop: 14 }}>+ {itens.length - MAX} peças</div>
        )}
        <div style={{ display: "flex", flex: 1 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", fontSize: 28, color: "rgba(255,255,255,0.7)" }}>
              {itens.length} peças · {lojas} {lojas === 1 ? "loja" : "lojas"}
            </div>
            <div style={{ display: "flex", fontSize: 30, color: "#FF8FB4" }}>Monte o seu em rotaleonida.com/outfit</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.7)" }}>Total</div>
            <div style={{ display: "flex", fontSize: 84, fontWeight: 800, color: "#FFC145", lineHeight: 1 }}>{dolar(total)}</div>
          </div>
        </div>
      </div>
    ),
    { width: LARGURA, height: ALTURA, headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
  );
}
