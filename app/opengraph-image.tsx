import { ImageResponse } from "next/og";

export const alt = "Rota Leonida: mapa interativo de Leonida em português";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Imagem() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", background: "linear-gradient(180deg, #0d0618 0%, #2a0c44 60%, #5a1450 100%)",
          color: "#fff", fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: 260, height: 260, borderRadius: 999, display: "flex",
            background: "linear-gradient(180deg, #ffd23f 0%, #ff8a3d 55%, #ff3ea5 100%)",
            boxShadow: "0 0 80px #ff3ea5",
          }}
        />
        <div style={{ display: "flex", fontSize: 110, fontWeight: 800, marginTop: 30, letterSpacing: 6, color: "#ffffff", textShadow: "0 0 30px #ff3ea5" }}>
          ROTA LEONIDA
        </div>
        <div style={{ display: "flex", fontSize: 38, color: "#2ef2ff", marginTop: 10 }}>
          Mapa interativo de Leonida em português
        </div>
      </div>
    ),
    size,
  );
}
