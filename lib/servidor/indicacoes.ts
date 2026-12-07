import "server-only";
// Programa de indicação do Passe Leonida.
// - Link: rotaleonida.com/?ref=CODIGO. O código fica no navegador e vai junto no checkout (ligarIndicado).
// - Compra aprovada de um indicado => indicação "pendente". Depois de 7 dias sem reembolso => "valida".
// - Ao validar: quem indicou SEM Passe soma para o Passe grátis (5 válidas liberam); COM Passe ganha 10% em R$.
// - Vendas em dólar viram reais pela taxa fixa USD_BRL (variável na Vercel; padrão 5,50).
// - Saque por PIX, pedido no /indicar e pago à mão pelo /admin (mínimo R$ 20).
import { randomInt } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export const INDICACOES_PARA_PASSE = 5;
export const COMISSAO = 0.1;
export const CARENCIA_DIAS = 7;
export const SAQUE_MINIMO = 20;
const taxaUsd = () => Number(process.env.USD_BRL) || 5.5;

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O e 1/I
const novoCodigo = () => Array.from({ length: 6 }, () => ALFABETO[randomInt(ALFABETO.length)]).join("");
export const codigoValido = (c: unknown): c is string => typeof c === "string" && /^[A-Z0-9]{4,12}$/.test(c);
const centavos = (v: number) => Math.round(v * 100) / 100;

/** Código de indicação do usuário (cria na primeira vez) */
export async function garantirIndicador(userId: string) {
  const b = db();
  const { data } = await b.from("indicadores").select("*").eq("user_id", userId).maybeSingle();
  if (data) return data as Indicador;
  for (let i = 0; i < 5; i++) {
    const { data: novo, error } = await b.from("indicadores").insert({ user_id: userId, codigo: novoCodigo() }).select("*").single();
    if (!error) return novo as Indicador;
    if (error.code !== "23505") throw error; // repetiu o código: tenta outro
    const { data: ja } = await b.from("indicadores").select("*").eq("user_id", userId).maybeSingle();
    if (ja) return ja as Indicador;
  }
  throw new Error("não deu para gerar o código de indicação");
}
type Indicador = { user_id: string; codigo: string; pix_tipo: string | null; pix_chave: string | null; pix_nome: string | null };

/** Liga o comprador a quem indicou (o primeiro link vale; ninguém se indica) */
export async function ligarIndicado(compradorId: string, codigo: unknown) {
  if (!codigoValido(codigo)) return;
  const b = db();
  const { data: ind } = await b.from("indicadores").select("user_id").eq("codigo", codigo).maybeSingle();
  if (!ind || ind.user_id === compradorId) return;
  await b.from("indicados").upsert({ comprador_id: compradorId, indicador_id: ind.user_id }, { onConflict: "comprador_id", ignoreDuplicates: true });
}

/** Compra aprovada: vira indicação pendente se o comprador veio por um link */
export async function registrarIndicacao(r: { pagamentoId: string; compradorId: string; valor: number; moeda: string }) {
  const b = db();
  const { data: lig } = await b.from("indicados").select("indicador_id").eq("comprador_id", r.compradorId).maybeSingle();
  if (!lig) return;
  const valorBrl = r.moeda === "USD" ? centavos(r.valor * taxaUsd()) : r.valor;
  await b.from("indicacoes").upsert(
    { pagamento_id: r.pagamentoId, indicador_id: lig.indicador_id, comprador_id: r.compradorId, valor: r.valor, moeda: r.moeda, valor_brl: valorBrl },
    { onConflict: "pagamento_id", ignoreDuplicates: true },
  );
}

/** Reembolso ou contestação: a indicação deixa de valer (e a comissão sai do saldo) */
export async function estornarIndicacao(pagamentoId: string) {
  await db().from("indicacoes").update({ status: "estornada" }).eq("pagamento_id", pagamentoId);
}

async function temPasse(userId: string) {
  const { data } = await db().from("passes").select("status").eq("user_id", userId).maybeSingle();
  return data?.status === "ativo";
}

/** Valida as indicações com mais de 7 dias (de um indicador ou de todos) e libera o Passe grátis quando chega a 5 */
export async function validarPendentes(indicadorId?: string) {
  const b = db();
  const limite = new Date(Date.now() - CARENCIA_DIAS * 86_400_000).toISOString();
  let q = b.from("indicacoes").select("*").eq("status", "pendente").lte("aprovada_em", limite).order("aprovada_em");
  if (indicadorId) q = q.eq("indicador_id", indicadorId);
  const { data: pendentes } = await q;
  for (const i of pendentes ?? []) {
    // a compra ainda vale? (o Passe do comprador continua ativo com este pagamento)
    const { data: p } = await b.from("passes").select("status, pagamento_id").eq("user_id", i.comprador_id).maybeSingle();
    if (!p || p.status !== "ativo" || p.pagamento_id !== i.pagamento_id) {
      await b.from("indicacoes").update({ status: "estornada" }).eq("pagamento_id", i.pagamento_id);
      continue;
    }
    const comPasse = await temPasse(i.indicador_id);
    await b
      .from("indicacoes")
      .update({
        status: "valida",
        tipo: comPasse ? "comissao" : "passe",
        comissao_brl: comPasse ? centavos(Number(i.valor_brl) * COMISSAO) : 0,
        valida_em: new Date().toISOString(),
      })
      .eq("pagamento_id", i.pagamento_id)
      .eq("status", "pendente");
    if (!comPasse) {
      const { count } = await b.from("indicacoes").select("*", { count: "exact", head: true }).eq("indicador_id", i.indicador_id).eq("status", "valida").eq("tipo", "passe");
      if ((count ?? 0) >= INDICACOES_PARA_PASSE) {
        await b.from("passes").upsert({
          user_id: i.indicador_id,
          status: "ativo",
          pagamento_id: `indicacao:${i.indicador_id}`,
          valor: 0,
          metodo: "indicacao",
          moeda: "BRL",
          pago_em: new Date().toISOString(),
          atualizado_em: new Date().toISOString(),
        });
      }
    }
  }
}

const soma = (l: { v: number }[]) => centavos(l.reduce((s, x) => s + x.v, 0));

export async function resumoDoIndicador(userId: string) {
  await validarPendentes(userId);
  const b = db();
  const [ind, { data: lista }, { data: saques }, comPasse] = await Promise.all([
    garantirIndicador(userId),
    b.from("indicacoes").select("status, tipo, valor_brl, comissao_brl, aprovada_em, valida_em, moeda").eq("indicador_id", userId).order("aprovada_em", { ascending: false }),
    b.from("saques").select("id, valor_brl, status, pedido_em, pago_em").eq("user_id", userId).order("pedido_em", { ascending: false }),
    temPasse(userId),
  ]);
  const ind2 = lista ?? [];
  const ganho = soma(ind2.filter((i) => i.status === "valida").map((i) => ({ v: Number(i.comissao_brl) })));
  const sacado = soma((saques ?? []).filter((s) => s.status !== "recusado").map((s) => ({ v: Number(s.valor_brl) })));
  return {
    codigo: ind.codigo,
    pix: ind.pix_chave ? { tipo: ind.pix_tipo, chave: ind.pix_chave, nome: ind.pix_nome } : null,
    temPasse: comPasse,
    validasParaPasse: ind2.filter((i) => i.status === "valida" && i.tipo === "passe").length,
    pendentes: ind2.filter((i) => i.status === "pendente").length,
    ganho,
    saldo: centavos(ganho - sacado),
    saqueAberto: (saques ?? []).some((s) => s.status === "pedido"),
    indicacoes: ind2.map((i) => ({
      status: i.status,
      tipo: i.tipo,
      comissao: Number(i.comissao_brl),
      aprovadaEm: i.aprovada_em,
      liberaEm: new Date(Date.parse(i.aprovada_em) + CARENCIA_DIAS * 86_400_000).toISOString(),
    })),
    saques: saques ?? [],
    regras: { paraPasse: INDICACOES_PARA_PASSE, comissao: COMISSAO, carenciaDias: CARENCIA_DIAS, saqueMinimo: SAQUE_MINIMO },
  };
}

const TIPOS_PIX = ["cpf", "email", "telefone", "aleatoria"] as const;
export async function salvarPix(userId: string, tipo: unknown, chave: unknown, nome: unknown) {
  if (!TIPOS_PIX.includes(tipo as (typeof TIPOS_PIX)[number])) return "tipo_invalido";
  const c = typeof chave === "string" ? chave.trim() : "";
  const n = typeof nome === "string" ? nome.trim().slice(0, 120) : "";
  const ok =
    (tipo === "cpf" && /^\d{11}$/.test(c.replace(/\D/g, ""))) ||
    (tipo === "email" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) && c.length <= 140) ||
    (tipo === "telefone" && /^\+?\d{10,13}$/.test(c.replace(/[\s()-]/g, ""))) ||
    (tipo === "aleatoria" && /^[0-9a-f-]{32,36}$/i.test(c));
  if (!ok || n.length < 3) return "chave_invalida";
  await garantirIndicador(userId);
  await db().from("indicadores").update({ pix_tipo: tipo, pix_chave: c, pix_nome: n }).eq("user_id", userId);
  return "ok";
}

export async function pedirSaque(userId: string) {
  const r = await resumoDoIndicador(userId);
  if (!r.pix) return "sem_pix";
  if (r.saqueAberto) return "ja_pedido";
  if (r.saldo < SAQUE_MINIMO) return "saldo_baixo";
  await db().from("saques").insert({ user_id: userId, valor_brl: r.saldo, pix_tipo: r.pix.tipo, pix_chave: r.pix.chave, pix_nome: r.pix.nome });
  return "ok";
}

// ---- admin ----
export async function painelIndicacoesAdmin() {
  await validarPendentes();
  const b = db();
  const [{ data: saques }, { data: inds }, { data: indicadores }] = await Promise.all([
    b.from("saques").select("*").order("pedido_em", { ascending: false }).limit(200),
    b.from("indicacoes").select("indicador_id, status, tipo, comissao_brl"),
    b.from("indicadores").select("user_id, codigo"),
  ]);
  const codigo = new Map((indicadores ?? []).map((i) => [i.user_id, i.codigo]));
  const porIndicador = new Map<string, { codigo: string; pendentes: number; validas: number; estornadas: number; comissao: number }>();
  for (const i of inds ?? []) {
    const r = porIndicador.get(i.indicador_id) ?? { codigo: codigo.get(i.indicador_id) ?? "—", pendentes: 0, validas: 0, estornadas: 0, comissao: 0 };
    if (i.status === "pendente") r.pendentes++;
    if (i.status === "valida") r.validas++;
    if (i.status === "estornada") r.estornadas++;
    if (i.status === "valida") r.comissao = centavos(r.comissao + Number(i.comissao_brl));
    porIndicador.set(i.indicador_id, r);
  }
  return { saques: saques ?? [], ranking: [...porIndicador.entries()].map(([id, r]) => ({ id, ...r })).sort((a, b) => b.validas + b.pendentes - (a.validas + a.pendentes)) };
}

export async function marcarSaque(id: string, status: "pago" | "recusado", admin: string, observacao: string | null) {
  await db()
    .from("saques")
    .update({ status, pago_em: status === "pago" ? new Date().toISOString() : null, pago_por: admin, observacao })
    .eq("id", id)
    .eq("status", "pedido");
}
