"use client";
import { JanelaTeste } from "./JanelaTeste";
// Painel do dono: usuários cadastrados, quem tem o Passe e liberação manual.
// Os dados vêm de /api/admin/* e só chegam para quem está na tabela public.admins.
import { ResultadoEnquete } from "./ResultadoEnquete";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Crown, RefreshCw } from "lucide-react";
import { entrarComGoogle, token, useConta } from "@/lib/nuvem";
import { ModeracaoSugestoes } from "./ModeracaoSugestoes";
import { AdminIndicacoes } from "./AdminIndicacoes";
import { ModeracaoLooks } from "./ModeracaoLooks";
import { ModeracaoFlagra } from "./ModeracaoFlagra";
import { LigarNotificacoes } from "./AvisoPendencias";
import { clienteSupabase } from "@/lib/nuvem";

type Usuario = {
  id: string;
  email: string | null;
  nome: string | null;
  criado: string;
  ultimoLogin: string | null;
  achados: number;
  sincronizado: string | null;
  passe: { status: string; origem: string; valor: number; metodo: string | null; moeda: string; pagoEm: string | null; observacao: string | null } | null;
  pagamentos: { id: string; status: string; valor: number | null; metodo: string | null; em: string }[];
};
type Filtro = "todos" | "premium" | "logados" | "pendentes" | "sem-passe";

const data = (s: string | null) =>
  s ? new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";
const premium = (u: Usuario) => u.passe?.status === "ativo";
const pendente = (u: Usuario) => !premium(u) && u.pagamentos.some((p) => p.status === "pending" || p.status === "in_process");
const STATUS_PAG: Record<string, string> = {
  approved: "aprovado",
  pending: "pendente",
  in_process: "em análise",
  rejected: "recusado",
  cancelled: "cancelado",
  refunded: "estornado",
  charged_back: "contestado",
};

export function PainelAdmin() {
  const conta = useConta();
  const [usuarios, setUsuarios] = useState<Usuario[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [aba, setAba] = useState<"usuarios" | "sugestoes" | "looks" | "flagra" | "indicacoes" | "enquete">("usuarios");
  const [pendentesLooks, setPendentesLooks] = useState<number | null>(null);
  const [pendentesFlagra, setPendentesFlagra] = useState<number | null>(null);
  const [pendentesSug, setPendentesSug] = useState<number | null>(null);

  const carregar = useCallback(async () => {
    setErro(null);
    const tk = await token();
    if (!tk) return;
    const r = await fetch("/api/admin/usuarios", { headers: { Authorization: `Bearer ${tk}` }, cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (r.status === 403) return setErro("Esta conta não tem acesso ao painel.");
    if (!r.ok) return setErro("Não deu para carregar agora. Tente de novo.");
    setUsuarios(j.usuarios);
  }, []);

  useEffect(() => {
    if (conta.usuario) carregar();
  }, [conta.usuario, carregar]);

  // números das abas já na abertura do painel (antes de abrir cada aba)
  useEffect(() => {
    if (!conta.usuario) return;
    clienteSupabase()
      ?.rpc("admin_pendencias")
      .then(({ data }) => {
        if (!data) return;
        const c = data as { sugestoes: number; looks: number; flagra: number };
        setPendentesSug(c.sugestoes);
        setPendentesLooks(c.looks);
        setPendentesFlagra(c.flagra);
      });
  }, [conta.usuario]);
  // depois de moderar, o aviso do topo e o título da aba se atualizam
  useEffect(() => {
    window.dispatchEvent(new Event("rl:pendencias"));
  }, [pendentesSug, pendentesLooks, pendentesFlagra]);

  const mudarPasse = async (u: Usuario, ativo: boolean) => {
    const observacao = ativo
      ? window.prompt(`Liberar o Passe para ${u.email}? Anote o motivo (ex.: comprovante Pix pelo WhatsApp):`, "Comprovante pelo WhatsApp")
      : window.prompt(`Revogar o Passe de ${u.email}? Motivo:`, "");
    if (observacao === null) return;
    setOcupado(u.id);
    const tk = await token();
    const r = await fetch("/api/admin/passe", {
      method: "POST",
      headers: { Authorization: `Bearer ${tk}`, "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, ativo, observacao }),
    });
    setOcupado(null);
    if (!r.ok) return window.alert("Não deu certo. Tente de novo.");
    carregar();
  };

  const totais = useMemo(() => {
    const l = usuarios ?? [];
    const pagos = l.filter((u) => premium(u) && u.passe?.origem !== "manual");
    return {
      total: l.length,
      premium: l.filter(premium).length,
      manuais: l.filter((u) => premium(u) && u.passe?.origem === "manual").length,
      logados: l.filter((u) => !premium(u)).length,
      pendentes: l.filter(pendente).length,
      // Mercado Pago cobra em real; Stripe (fora do Brasil) em dólar: somados separados, sem converter
      receitaBrl: pagos.filter((u) => u.passe?.moeda !== "USD").reduce((s, u) => s + (u.passe?.valor ?? 0), 0),
      receitaUsd: pagos.filter((u) => u.passe?.moeda === "USD").reduce((s, u) => s + (u.passe?.valor ?? 0), 0),
      vendasMp: pagos.filter((u) => u.passe?.moeda !== "USD").length,
      vendasStripe: pagos.filter((u) => u.passe?.moeda === "USD").length,
      hoje: l.filter((u) => u.criado.slice(0, 10) === new Date().toISOString().slice(0, 10)).length,
    };
  }, [usuarios]);

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return (usuarios ?? []).filter((u) => {
      if (filtro === "premium" && !premium(u)) return false;
      if (filtro === "logados" && premium(u)) return false;
      if (filtro === "pendentes" && !pendente(u)) return false;
      if (filtro === "sem-passe" && (premium(u) || !u.passe)) return false;
      return !q || `${u.email} ${u.nome} ${u.id}`.toLowerCase().includes(q);
    });
  }, [usuarios, busca, filtro]);

  if (!conta.usuario)
    return (
      <section className="admin">
        <h1>Painel</h1>
      <div className="admin-notif">
        <LigarNotificacoes />
      </div>
        <p>Entre com a conta Google de administrador.</p>
        <button className="btn btn-principal" onClick={() => entrarComGoogle()}>
          Entrar com o Google
        </button>
      </section>
    );

  return (
    <section className="admin">
      <h1>Painel</h1>
      {erro && <p className="passe-nota--aviso">{erro}</p>}
      {usuarios && (
        <div className="admin-abas" role="tablist">
          <button role="tab" className={`chip ${aba === "usuarios" ? "ativo" : ""}`} aria-selected={aba === "usuarios"} onClick={() => setAba("usuarios")}>
            Usuários
          </button>
          <button role="tab" className={`chip ${aba === "sugestoes" ? "ativo" : ""}`} aria-selected={aba === "sugestoes"} onClick={() => setAba("sugestoes")}>
            Sugestões{pendentesSug ? ` (${pendentesSug} novas)` : ""}
          </button>
          <button role="tab" className={`chip ${aba === "looks" ? "ativo" : ""}`} aria-selected={aba === "looks"} onClick={() => setAba("looks")}>
            Looks da galera{pendentesLooks ? ` (${pendentesLooks} em análise)` : ""}
          </button>
          <button role="tab" className={`chip ${aba === "flagra" ? "ativo" : ""}`} aria-selected={aba === "flagra"} onClick={() => setAba("flagra")}>
            Flagra{pendentesFlagra ? ` (${pendentesFlagra} em análise)` : ""}
          </button>
          <button role="tab" className={`chip ${aba === "enquete" ? "ativo" : ""}`} aria-selected={aba === "enquete"} onClick={() => setAba("enquete")}>
            Enquete
          </button>
          <button role="tab" className={`chip ${aba === "indicacoes" ? "ativo" : ""}`} aria-selected={aba === "indicacoes"} onClick={() => setAba("indicacoes")}>
            Indicações e saques
          </button>
        </div>
      )}
      {usuarios && aba === "sugestoes" && <ModeracaoSugestoes onPendentes={setPendentesSug} />}
      {usuarios && aba === "looks" && <ModeracaoLooks onPendentes={setPendentesLooks} />}
      {usuarios && aba === "flagra" && <ModeracaoFlagra onPendentes={setPendentesFlagra} />}
      {usuarios && aba === "indicacoes" && <AdminIndicacoes />}
      {usuarios && aba === "enquete" && <ResultadoEnquete />}
      {usuarios && aba === "usuarios" && (
        <>
          <div className="admin-cards">
            <div className="admin-card">
              <b>{totais.total}</b>
              <small>cadastrados ({totais.hoje} hoje)</small>
            </div>
            <div className="admin-card">
              <b>{totais.premium}</b>
              <small>premium ({totais.manuais} liberados à mão)</small>
            </div>
            <div className="admin-card">
              <b>{totais.logados}</b>
              <small>só logados (grátis)</small>
            </div>
            <div className="admin-card">
              <b>{totais.pendentes}</b>
              <small>pagamento pendente</small>
            </div>
            <div className="admin-card">
              <b>R$ {totais.receitaBrl.toFixed(2).replace(".", ",")}</b>
              <small>
                Mercado Pago ({totais.vendasMp} {totais.vendasMp === 1 ? "venda" : "vendas"})
              </small>
            </div>
            <div className="admin-card">
              <b>US$ {totais.receitaUsd.toFixed(2).replace(".", ",")}</b>
              <small>
                Stripe ({totais.vendasStripe} {totais.vendasStripe === 1 ? "venda" : "vendas"})
              </small>
            </div>
          </div>
          <JanelaTeste />
          <div className="admin-filtros">
            <input type="search" placeholder="Buscar e-mail ou nome" value={busca} onChange={(e) => setBusca(e.target.value)} />
            {(
              [
                ["todos", "Todos"],
                ["premium", "Premium"],
                ["logados", "Só logados"],
                ["pendentes", "Pendentes"],
                ["sem-passe", "Revogados/estornados"],
              ] as [Filtro, string][]
            ).map(([f, nome]) => (
              <button key={f} className={`chip ${filtro === f ? "ativo" : ""}`} aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
                {nome}
              </button>
            ))}
            <button
              className="chip"
              title="Copia os e-mails de quem tem conta e não tem Passe, separados por vírgula, para colar no campo Cco do Gmail"
              onClick={async () => {
                const emails = (usuarios ?? []).filter((u) => !premium(u) && u.email).map((u) => u.email as string);
                try {
                  await navigator.clipboard.writeText(emails.join(", "));
                  window.alert(`${emails.length} e-mails copiados. Cole no campo Cco (não no Para), para ninguém ver o e-mail dos outros.`);
                } catch {
                  window.prompt("Copie os e-mails:", emails.join(", "));
                }
              }}
            >
              <Copy size={14} aria-hidden /> Copiar e-mails sem Passe
            </button>
            <button className="chip" onClick={carregar} aria-label="Atualizar">
              <RefreshCw size={14} aria-hidden /> Atualizar
            </button>
          </div>
          <div className="admin-tabela-caixa">
            <table className="admin-tabela">
              <thead>
                <tr>
                  <th>Usuário</th>
                  <th>Status</th>
                  <th>Cadastro / último login</th>
                  <th>Uso</th>
                  <th>Pagamentos</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {lista.map((u) => (
                  <tr key={u.id}>
                    <td>
                      {u.email ?? "—"}
                      {u.nome && <small>{u.nome}</small>}
                    </td>
                    <td>
                      {premium(u) ? (
                        <span className="admin-status admin-status--premium">
                          <Crown size={11} aria-hidden /> Premium{u.passe?.origem === "manual" ? " (manual)" : ""}
                        </span>
                      ) : u.passe ? (
                        <span className="admin-status admin-status--off">{u.passe.status}</span>
                      ) : (
                        <span className="admin-status admin-status--logado">Só logado</span>
                      )}
                      {u.passe?.observacao && <small>{u.passe.observacao}</small>}
                    </td>
                    <td>
                      {data(u.criado)}
                      <small>{data(u.ultimoLogin)}</small>
                    </td>
                    <td>
                      {u.achados} marcados
                      <small>sync {data(u.sincronizado)}</small>
                    </td>
                    <td>
                      {u.pagamentos.length === 0
                        ? "—"
                        : u.pagamentos.slice(0, 3).map((p) => (
                            <small key={p.id}>
                              #{p.id} · {STATUS_PAG[p.status] ?? p.status} · {p.metodo ?? ""} · {data(p.em)}
                            </small>
                          ))}
                    </td>
                    <td className="admin-acao">
                      {premium(u) ? (
                        <button className="revogar" disabled={ocupado === u.id} onClick={() => mudarPasse(u, false)}>
                          Revogar
                        </button>
                      ) : (
                        <button className="liberar" disabled={ocupado === u.id} onClick={() => mudarPasse(u, true)}>
                          Liberar Premium
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {!usuarios && !erro && <p>Carregando…</p>}
    </section>
  );
}
