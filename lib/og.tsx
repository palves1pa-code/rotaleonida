// Imagem de compartilhamento (WhatsApp, Discord, X) gerada por página: logo oficial + título + número.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const tamanhoOg = { width: 1200, height: 630 };

let logo: Promise<string> | null = null;
const logoBase64 = () =>
  (logo ??= readFile(join(process.cwd(), "public/brand/logo/rota-leonida-logo-fundo-escuro.png")).then(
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
          padding: "64px 72px",
          background: "linear-gradient(160deg, #1b1026 0%, #2a1236 45%, #5a1f3a 75%, #c2462e 100%)",
          color: "#fff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={480} height={100} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: "#ffc94a" }}>{rotulo}</div>
          <div style={{ fontSize: titulo.length > 60 ? 56 : 68, fontWeight: 800, lineHeight: 1.08 }}>{titulo}</div>
          {detalhe && <div style={{ fontSize: 34, color: "#f2d9e6" }}>{detalhe}</div>}
        </div>
      </div>
    ),
    tamanhoOg,
  );
}
