"use client";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { outfit, substituidas, useOutfit, type InfoPeca } from "@/lib/outfit";
import { urlDados } from "@/lib/versao";

type Bruta = [string, string | null, string | null, string, string | null, number | null, string | null];
let info: Promise<Map<string, InfoPeca>> | null = null;
const carregarInfo = () =>
  (info ??= fetch(urlDados("pecas.json"))
    .then((r) => r.json())
    .then((d: { pecas: Bruta[] }) => new Map(d.pecas.map((p) => [p[3], { grupo: p[6] ?? "Other", tipo: p[1] ?? "Item" }]))));

/** "Adicionar ao outfit" na página da peça */
export function BotaoOutfit({ slug, grupo, tipo }: { slug: string; grupo: string; tipo: string }) {
  const atual = useOutfit();
  const tem = atual.pecas.includes(slug);
  if (tem)
    return (
      <span className="botoes-linha">
        <button className="btn btn-tenho" onClick={() => outfit.tirar(slug)}>
          <Check size={18} aria-hidden /> No seu outfit
        </button>
        <Link prefetch={false} className="btn btn-principal" href="/outfit">
          Ver outfit ({atual.pecas.length})
        </Link>
      </span>
    );
  return (
    <button
      className="btn btn-tenho"
      onClick={async () => {
        const m = await carregarInfo().catch(() => new Map<string, InfoPeca>());
        outfit.por(slug, substituidas({ grupo, tipo }, outfit.ler().pecas, (s) => m.get(s)));
      }}
    >
      <Plus size={18} aria-hidden /> Adicionar ao outfit
    </button>
  );
}
