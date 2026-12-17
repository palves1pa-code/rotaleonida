// Rota Leonida: autoriza o envio de um print do jogo direto do navegador para o R2 (sem passar pela Vercel).
// POST { acao: "enviar", tamanho, tipo, destino? }  -> { url, chave }  (URL assinada de PUT, vale 5 min)
//   destino: "galera" (Looks da galera, padrão) ou "flagra" (posts da rede Flagra)
// POST { acao: "apagar", chave }          -> { ok }          (dono do arquivo ou admin)
// Segredos (painel do Supabase > Edge Functions > Secrets): R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
import { createClient } from "npm:@supabase/supabase-js@2";
import { AwsClient } from "npm:aws4fetch@1.0.20";

const ORIGENS = ["https://rotaleonida.com", "https://www.rotaleonida.com", "http://localhost:3000", "http://localhost:3124"];
const MAX = 900_000; // bytes
const TIPOS: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg" };

function cors(req: Request) {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGENS.includes(o) || o.endsWith(".vercel.app") ? o : ORIGENS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}

Deno.serve(async (req) => {
  const h = cors(req);
  const resp = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status, headers: { ...h, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return resp(405, { erro: "método" });

  const conta = Deno.env.get("R2_ACCOUNT_ID"), id = Deno.env.get("R2_ACCESS_KEY_ID"), segredo = Deno.env.get("R2_SECRET_ACCESS_KEY");
  const balde = Deno.env.get("R2_BUCKET") ?? "rotaleonida-midia";
  if (!conta || !id || !segredo) return resp(503, { erro: "envio ainda não configurado" });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    auth: { persistSession: false },
  });
  const { data: u } = await sb.auth.getUser();
  const uid = u.user?.id;
  if (!uid) return resp(401, { erro: "login" });

  let corpo: { acao?: string; tamanho?: number; tipo?: string; chave?: string; destino?: string };
  try { corpo = await req.json(); } catch { return resp(400, { erro: "corpo" }); }

  const r2 = new AwsClient({ accessKeyId: id, secretAccessKey: segredo, service: "s3", region: "auto" });
  const base = `https://${conta}.r2.cloudflarestorage.com/${balde}`;

  if (corpo.acao === "apagar") {
    const chave = String(corpo.chave ?? "");
    if (!/^(galera|flagra)\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg)$/.test(chave)) return resp(400, { erro: "chave" });
    const dono = chave.split("/")[1] === uid;
    const { data: adm } = await sb.rpc("e_admin");
    if (!dono && adm !== true) return resp(403, { erro: "sem permissão" });
    const r = await r2.fetch(`${base}/${chave}`, { method: "DELETE" });
    return resp(r.ok || r.status === 404 ? 200 : 502, { ok: r.ok || r.status === 404 });
  }

  // enviar
  const { data: perfil } = await sb.from("perfis").select("bloqueado").eq("user_id", uid).maybeSingle();
  if (!perfil) return resp(400, { erro: "perfil" });
  if (perfil.bloqueado) return resp(403, { erro: "bloqueado" });
  const destino = corpo.destino === "flagra" ? "flagra" : "galera";
  const { data: hoje } = await sb.rpc(destino === "flagra" ? "posts_hoje" : "looks_hoje");
  if (typeof hoje === "number" && hoje >= 10) return resp(429, { erro: "limite diário" });
  const tamanho = Number(corpo.tamanho), ext = TIPOS[String(corpo.tipo)];
  if (!ext) return resp(400, { erro: "tipo" });
  if (!Number.isInteger(tamanho) || tamanho < 1000 || tamanho > MAX) return resp(400, { erro: "tamanho" });

  const chave = `${destino}/${uid}/${crypto.randomUUID()}.${ext}`;
  const assinado = await r2.sign(
    new Request(`${base}/${chave}?X-Amz-Expires=300`, {
      method: "PUT",
      headers: { "Content-Type": String(corpo.tipo), "Content-Length": String(tamanho), "Cache-Control": "public, max-age=31536000, immutable" },
    }),
    { aws: { signQuery: true, allHeaders: true } },
  );
  return resp(200, { url: assinado.url, chave, headers: { "Content-Type": String(corpo.tipo), "Cache-Control": "public, max-age=31536000, immutable" } });
});
