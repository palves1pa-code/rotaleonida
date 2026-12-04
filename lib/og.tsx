// Imagem de compartilhamento (WhatsApp, Discord, X) gerada por página: logo oficial + título + número.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const tamanhoOg = { width: 1200, height: 630 };

let logo: Promise<string> | null = null;
const logoBase64 = () =>
  (logo ??= readFile(join(process.cwd(), "public/brand/logo/rota-leonida-placa.png")).then(
    (b) => `data:image/png;base64,${b.toString("base64")}`,
  ));

export async function imagemOg({ rotulo, titulo, detalhe }: { rotulo: string; titulo: string; detalhe?: string }) {
  const src = await logoBase64();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "48px 72px 64px",
          background: "radial-gradient(ellipse at 80% 110%, rgba(255,61,154,0.45), rgba(23,18,29,0) 60%), linear-gradient(160deg, #17121D 0%, #231B2B 55%, #3A1A3A 100%)",
          borderTop: "10px solid #FF8FB4",
          color: "#fff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={440} height={162} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: "#FFC145" }}>{rotulo}</div>
          <div style={{ fontSize: titulo.length > 60 ? 56 : 68, fontWeight: 800, lineHeight: 1.08 }}>{titulo}</div>
          {detalhe && <div style={{ fontSize: 34, color: "#FF8FB4" }}>{detalhe}</div>}
        </div>
      </div>
    ),
    tamanhoOg,
  );
}
