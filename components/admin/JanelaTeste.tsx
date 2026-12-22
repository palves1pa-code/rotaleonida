"use client";
// Abre uma janela em que quem já usou o teste do Passe pode testar de novo (uma vez), perto de lançamentos e atualizações.
import { useCallback, useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { clienteSupabase } from "@/lib/nuvem";

type J = { id: number; nome: string; inicio: string; fim: string };

export function JanelaTeste() {
  const [lista, setLista] = useState<J[]>([]);
  const [nome, setNome] = useState("");
  const [dias, setDias] = useState(3);
  const [msg, setMsg] = useState("");
  const carregar = useCallback(() => {
    clienteSupabase()
      ?.from("janelas_teste")
      .select("id,nome,inicio,fim")
      .order("inicio", { ascending: false })
      .limit(5)
      .then(({ data }) => setLista((data as J[]) ?? []));
  }, []);
  useEffect(carregar, [carregar]);
  const agora = Date.now();
  const aberta = lista.find((j) => Date.parse(j.inicio) <= agora && Date.parse(j.fim) >= agora);
  const abrir = async () => {
    const sb = clienteSupabase();
    if (!sb || !nome.trim()) return;
    const inicio = new Date();
    const fim = new Date(inicio.getTime() + dias * 86400000);
    const { error } = await sb.from("janelas_teste").insert({ nome: nome.trim(), inicio: inicio.toISOString(), fim: fim.toISOString() });
    setMsg(error ? "Não deu para abrir agora." : "Janela aberta.");
    setNome("");
    carregar();
  };
  const fechar = async (id: number) => {
    await clienteSupabase()?.from("janelas_teste").update({ fim: new Date().toISOString() }).eq("id", id);
    carregar();
  };
  return (
    <section className="admin-janela">
      <b>
        <Timer size={15} aria-hidden /> Teste grátis de novo
      </b>
      {aberta ? (
        <p>
          Aberta: <b>{aberta.nome}</b> até {new Date(aberta.fim).toLocaleString("pt-BR")}.{" "}
          <button className="chip chip-mini" onClick={() => fechar(aberta.id)}>
            Encerrar agora
          </button>
        </p>
      ) : (
        <p className="dica">Quem já usou o teste ou o período liberado ganha mais um teste, uma vez, enquanto a janela estiver aberta. Use perto de lançamentos e atualizações.</p>
      )}
      {!aberta && (
        <div className="admin-filtros">
          <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} placeholder="Motivo (ex.: atualização de janeiro)" />
          <select value={dias} onChange={(e) => setDias(Number(e.target.value))} aria-label="Duração">
            {[1, 2, 3, 5, 7].map((d) => (
              <option key={d} value={d}>
                {d} {d === 1 ? "dia" : "dias"}
              </option>
            ))}
          </select>
          <button className="chip" onClick={abrir} disabled={!nome.trim()}>
            Abrir janela
          </button>
        </div>
      )}
      {msg && <p className="dica">{msg}</p>}
    </section>
  );
}
