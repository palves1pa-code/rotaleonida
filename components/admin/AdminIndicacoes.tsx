"use client";
// Indicações no /admin: saques pedidos (pagar por PIX à mão e marcar) e ranking de quem indica.
import { useCallback, useEffect, useState } from "react";
import { Check, Copy, RefreshCw, X } from "lucide-react";
import { token } from "@/lib/nuvem";

type Saque = { id: string; user_id: string; valor_brl: number; pix_tipo: string | null; pix_chave: string; pix_nome: string | null; status: string; pedido_em: string; pago_em: string | null; observacao: string | null };
type Linha = { id: string; codigo: string; pendentes: number; validas: number; estornadas: number; comissao: number };
const reais = (v: number) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dia = (s: string) => new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function AdminIndicacoes() {
  const [d, setD] = useState<{ saques: Saque[]; ranking: Linha[] } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const carregar = useCallback(async () => {
    const tk = await token();
    if (!tk) return;
    const r = await fetch("/api/admin/indicacoes", { headers: { Authorization: `Bearer ${tk}` }, cache: "no-store" });
    if (!r.ok) return setErro("Não deu para carregar as indicações.");
    setD(await r.json());
  }, []);
  useEffect(() => {
    carregar();
  }, [carregar]);
  const marcar = async (s: Saque, status: "pago" | "recusado") => {
    const observacao = status === "recusado" ? prompt("Motivo (a pessoa não vê):") : null;
    if (status === "pago" && !confirm(`Confirmar que você já fez o PIX de ${reais(s.valor_brl)} para ${s.pix_nome ?? s.pix_chave}?`)) return;
    const tk = await token();
    await fetch("/api/admin/indicacoes", { method: "POST", headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" }, body: JSON.stringify({ id: s.id, status, observacao }) });
    carregar();
  };
  if (erro) return <p>{erro}</p>;
  if (!d) return <p>Carregando indicações…</p>;
  const abertos = d.saques.filter((s) => s.status === "pedido");
  return (
    <section className="admin-indicacoes">
      <h2>
        Indicações{" "}
        <button className="icone-btn" onClick={carregar} aria-label="Atualizar">
          <RefreshCw size={16} />
        </button>
      </h2>
      <h3>Saques para pagar ({abertos.length})</h3>
      {abertos.length === 0 && <p>Nenhum saque pendente.</p>}
      <ul className="indicar-lista">
        {d.saques.map((s) => (
          <li key={s.id}>
            <span>
              <b>{reais(s.valor_brl)}</b> · {s.pix_nome ?? "—"} · {s.pix_tipo}: <code>{s.pix_chave}</code>{" "}
              <button className="chip chip-mini" onClick={() => navigator.clipboard.writeText(s.pix_chave)}>
                <Copy size={12} aria-hidden /> copiar
              </button>
            </span>
            <small>
              pedido {dia(s.pedido_em)} · {s.status}
              {s.pago_em && ` em ${dia(s.pago_em)}`}
            </small>
            {s.status === "pedido" && (
              <span className="item-acoes">
                <button className="chip" onClick={() => marcar(s, "pago")}>
                  <Check size={14} aria-hidden /> Já paguei
                </button>
                <button className="chip chip-perigo" onClick={() => marcar(s, "recusado")}>
                  <X size={14} aria-hidden /> Recusar
                </button>
              </span>
            )}
          </li>
        ))}
      </ul>
      <h3>Quem mais indica</h3>
      <table className="admin-tabela">
        <thead>
          <tr>
            <th>Código</th>
            <th>Confirmadas</th>
            <th>Aguardando</th>
            <th>Reembolsadas</th>
            <th>Comissão</th>
          </tr>
        </thead>
        <tbody>
          {d.ranking.map((l) => (
            <tr key={l.id}>
              <td>{l.codigo}</td>
              <td>{l.validas}</td>
              <td>{l.pendentes}</td>
              <td>{l.estornadas}</td>
              <td>{reais(l.comissao)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
