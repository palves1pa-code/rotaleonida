"use client";
// Enquete para quem está logado (tabela enquete_respostas, ver supabase/migrations/0017_enquete.sql).
// Direto do navegador com RLS: cada pessoa grava a própria resposta; só o admin lê todas.
import { clienteSupabase } from "./nuvem";

export const ENQUETE = "2026-12";

export const CONSOLES = [
  { id: "ps", nome: "PlayStation" },
  { id: "xbox", nome: "Xbox" },
  { id: "pc", nome: "PC" },
  { id: "nao_joga", nome: "Ainda não estou jogando" },
] as const;

export const PAGARIA = [
  { id: "rota_raros", nome: "Rota pronta dos carros raros mais valiosos" },
  { id: "rota_100", nome: "Rota de 100% sem perder tempo" },
  { id: "nuvem", nome: "Progresso salvo em todos os aparelhos" },
  { id: "offline", nome: "Mapa funcionando sem internet" },
  { id: "antes", nome: "Novidades antes de todo mundo" },
  { id: "menor", nome: "Um preço menor" },
  { id: "nada", nome: "Nada, só uso o grátis" },
] as const;

/** O que mais quer ver. Com link: já existe e a pessoa é levada para lá. */
export const QUER: { id: string; nome: string; link?: string }[] = [
  { id: "raros", nome: "Achar carros raros para vender", link: "/categoria/veiculos-raros" },
  { id: "outfit", nome: "Montar looks e achar roupas", link: "/outfit" },
  { id: "controles", nome: "Comandos e macetes do controle", link: "/controles" },
  { id: "codigos", nome: "Códigos de cofres e senhas", link: "/codigos" },
  { id: "platina", nome: "Checklist de platina e 100%", link: "/conquistas" },
  { id: "easter", nome: "Easter eggs e segredos", link: "/easter-eggs" },
  { id: "flagra", nome: "Postar e ver prints da galera", link: "/flagra" },
  { id: "armeiro", nome: "Montar armas e ver atributos (Armeiro)" },
  { id: "oficina", nome: "Tunar carros e ver peças (Oficina)" },
  { id: "online", nome: "Guia do GTA Online quando lançar" },
  { id: "videos", nome: "Vídeos curtos mostrando onde fica cada coisa" },
  { id: "outro", nome: "Outra coisa" },
];

export type Resposta = {
  enquete: string;
  console: string | null;
  pagaria: string[];
  quer: string | null;
  outro: string | null;
  criado_em?: string;
};

export async function minhaResposta(): Promise<Resposta | null> {
  const sb = clienteSupabase();
  if (!sb) return null;
  const { data } = await sb.from("enquete_respostas").select("enquete, console, pagaria, quer, outro").eq("enquete", ENQUETE).maybeSingle();
  return (data as Resposta | null) ?? null;
}

export async function salvarResposta(uid: string, parte: Partial<Resposta>) {
  const sb = clienteSupabase();
  if (!sb) return false;
  const { error } = await sb
    .from("enquete_respostas")
    .upsert({ usuario: uid, enquete: ENQUETE, ...parte, atualizado_em: new Date().toISOString() }, { onConflict: "usuario,enquete" });
  return !error;
}

/** Só o admin consegue ler todas (RLS) */
export async function todasRespostas(): Promise<Resposta[]> {
  const sb = clienteSupabase();
  if (!sb) return [];
  const { data } = await sb.from("enquete_respostas").select("enquete, console, pagaria, quer, outro, criado_em").eq("enquete", ENQUETE).order("criado_em", { ascending: false }).limit(5000);
  return (data as Resposta[]) ?? [];
}
