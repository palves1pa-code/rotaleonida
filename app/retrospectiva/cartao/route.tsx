// Cartão da Retrospectiva Leonida 2026 (1080×1350, formato de post/story).
// Só recebe números e códigos; nomes de categoria e condado são traduzidos aqui.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { nomeCondado } from "@/lib/pontos-cliente";
import { nomeCapitulo } from "@/lib/retrospectiva";
import type { CategoriaId } from "@/lib/tipos";

let logo: Promise<string> | null = null;
const logoBase64 = () =>
  (logo ??= readFile(join(process.cwd(), "public/brand/logo/rota-leonida-placa.png")).then((b) => `data:image/png;base64,${b.toString("base64")}`));

const num = (v: string | null, max = 100000) => Math.min(max, Math.max(0, Math.floor(Number(v) || 0)));
const fmt = (n: number) => n.toLocaleString("pt-BR");

function Bloco({ valor, rotulo, cor = "#FFC145" }: { valor: string; rotulo: string; cor?: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: 466,
        padding: "26px 30px",
        borderRadius: 24,
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.14)",
      }}
    >
      <div style={{ display: "flex", fontSize: valor.length > 12 ? 46 : 64, fontWeight: 800, color: cor, lineHeight: 1.05 }}>{valor}</div>
      <div style={{ display: "flex", fontSize: 26, color: "rgba(255,255,255,0.75)", marginTop: 8 }}>{rotulo}</div>
    </div>
  );
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const itens = num(q.get("i"));
  const missoes = num(q.get("m"), 500);
  const totalMissoes = num(q.get("mt"), 500);
  const capitulo = num(q.get("c"), 99);
  const dias = num(q.get("d"), 400);
  const recorde = num(q.get("rec"), 10000);
  const cat = CATEGORIA_POR_ID[q.get("cat") as CategoriaId];
  const catN = num(q.get("catn"));
  const condado = nomeCondado(/^[A-Za-z .'-]{1,40}$/.test(q.get("co") ?? "") ? q.get("co") : null);
  const apelido = (q.get("n") ?? "").replace(/[\u0000-\u001f]/g, "").slice(0, 24);
  const src = await logoBase64();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "52px 56px",
          background: "radial-gradient(ellipse at 15% 0%, rgba(255,193,69,0.25), rgba(23,18,29,0) 50%), radial-gradient(ellipse at 85% 105%, rgba(255,61,154,0.5), rgba(23,18,29,0) 60%), linear-gradient(165deg, #17121D 0%, #231B2B 55%, #3A1A3A 100%)",
          borderTop: "12px solid #FF8FB4",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={330} height={122} alt="" />
          <div style={{ display: "flex", fontSize: 28, letterSpacing: 4, textTransform: "uppercase", color: "#FFC145" }}>Retrospectiva 2026</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 46 }}>
          <div style={{ display: "flex", fontSize: 34, color: "#FF8FB4" }}>{apelido ? `${apelido} em Leonida` : "Meu ano em Leonida"}</div>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 800, lineHeight: 1 }}>{fmt(itens)} achados</div>
          <div style={{ display: "flex", fontSize: 30, color: "rgba(255,255,255,0.75)", marginTop: 10 }}>marcados no mapa da Rota Leonida</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, marginTop: 44 }}>
          <Bloco valor={nomeCapitulo(capitulo)} rotulo={totalMissoes ? `${missoes} de ${totalMissoes} missões principais` : "na história"} />
          <Bloco valor={dias ? `${fmt(dias)} ${dias === 1 ? "dia" : "dias"}` : "—"} rotulo={recorde ? `de caça · recorde: ${fmt(recorde)} num dia` : "de caça no mapa"} cor="#7FE3C4" />
          <Bloco valor={cat ? fmt(catN) : "—"} rotulo={cat ? `${cat.nome}: minha coleção favorita` : "coleção favorita"} cor="#FF8FB4" />
          <Bloco valor={condado ? condado.replace("Condado de ", "") : "—"} rotulo="condado que eu mais explorei" cor="#9AB8FF" />
        </div>
        <div style={{ display: "flex", flex: 1 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", fontSize: 30, color: "#FF8FB4" }}>Faça a sua em rotaleonida.com/retrospectiva</div>
          <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.55)" }}>#GTA6</div>
        </div>
      </div>
    ),
    { width: 1080, height: 1350, headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
  );
}
