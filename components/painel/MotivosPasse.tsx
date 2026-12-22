"use client";
// Para quem tem conta e ainda não tem o Passe: mostra, com os dados da própria pessoa, o que o Passe destrava.
// - quanto vale (venda real) o que ela ainda não pegou dos carros raros
// - o progresso na coleção do último achado e quão perto está o próximo (a rota fica borrada)
// - teste grátis de novo, uma vez, quando o admin abre uma janela perto de lançamentos e atualizações
// - números do site (só totais: contas e achados marcados)
// A ordem dos blocos segue os motivos que mais levaram cliques no Passe nos últimos 30 dias.
import { useEffect, useMemo, useState } from "react";
import { Coins, Lock, Route, Timer, Users } from "lucide-react";
import type { PontoCliente } from "@/lib/pontos-cliente";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { carregarFichas, type FichaRaro } from "@/lib/raros";
import { lngLatParaJogo } from "@/lib/coords";
import { useQuando } from "@/lib/progresso/quando";
import { definirTeste, passe, useBloqueado, useLogado, useTesteAte } from "@/lib/passe";
import { clienteSupabase } from "@/lib/nuvem";
import { formatarNumero } from "@/lib/texto";
import { evento } from "@/lib/eventos";

type Numeros = { contas: number; contas_semana: number; achados: number; motivos: Record<string, number> };
type Janela = { nome: string; fim: string; pode: boolean } | null;

const dist = (a: PontoCliente, b: PontoCliente) => {
  const p = lngLatParaJogo(a.lngLat[0], a.lngLat[1]);
  const q = lngLatParaJogo(b.lngLat[0], b.lngLat[1]);
  return Math.hypot(p.x - q.x, p.y - q.y);
};
const metros = (d: number) => (d < 1000 ? `${Math.max(10, Math.round(d / 10) * 10)} m` : `${(d / 1000).toFixed(1).replace(".", ",")} km`);
const dinheiro = (s: string | undefined) => (s ? Number(s.replace(/\D/g, "")) || 0 : 0);
const curto = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(1).replace(".", ",")} mi` : `$${formatarNumero(n)}`);

export function MotivosPasse({ pontos, achados }: { pontos: PontoCliente[] | null; achados: ReadonlySet<string> }) {
  const logado = useLogado();
  const bloqueado = useBloqueado();
  const testeAte = useTesteAte();
  const quando = useQuando();
  const [fichas, setFichas] = useState<Record<string, FichaRaro> | null>(null);
  const [numeros, setNumeros] = useState<Numeros | null>(null);
  const [janela, setJanela] = useState<Janela>(null);
  const [reabrindo, setReabrindo] = useState(false);
  const mostrar = logado && bloqueado && achados.size > 0;

  useEffect(() => {
    if (!mostrar) return;
    let vivo = true;
    carregarFichas().then((f) => vivo && setFichas(f));
    const sb = clienteSupabase();
    sb?.rpc("numeros_publicos").then(({ data }) => vivo && data && setNumeros(data as Numeros), () => {});
    sb?.rpc("janela_teste").then(({ data }) => vivo && setJanela((data as Janela) ?? null), () => {});
    evento("motivos_passe_visto");
    return () => {
      vivo = false;
    };
  }, [mostrar]);

  // Valor de venda (Map Genie) dos carros raros ainda não pegos
  const naMesa = useMemo(() => {
    if (!fichas) return null;
    let total = 0;
    let n = 0;
    for (const [id, f] of Object.entries(fichas)) {
      if (achados.has(id)) continue;
      const v = dinheiro(f.ficha.find(([k]) => k === "Valor de venda")?.[1]);
      if (v > 0) {
        total += v;
        n++;
      }
    }
    return n ? { total, n } : null;
  }, [fichas, achados]);

  // Coleção do último achado: quantos já, quantos no total e o mais perto que falta
  const progresso = useMemo(() => {
    if (!pontos) return null;
    const ultimo = Object.entries(quando)
      .filter(([id]) => achados.has(id))
      .sort((a, b) => b[1] - a[1])[0]?.[0];
    const base = pontos.find((p) => p.id === ultimo);
    if (!base) return null;
    const mesmo = (p: PontoCliente) => (base.colecao ? p.colecao === base.colecao : p.categoria === base.categoria);
    const grupo = pontos.filter(mesmo);
    const faltam = grupo.filter((p) => !achados.has(p.id)).sort((a, b) => dist(base, a) - dist(base, b));
    if (!faltam.length || grupo.length < 3) return null;
    const nome = base.colecao ?? CATEGORIA_POR_ID[base.categoria]?.nome ?? "";
    return { nome, feitos: grupo.length - faltam.length, total: grupo.length, perto: dist(base, faltam[0]), proximos: faltam.slice(0, 4) };
  }, [pontos, quando, achados]);

  if (!mostrar) return null;

  const reabrir = async () => {
    const sb = clienteSupabase();
    if (!sb) return;
    setReabrindo(true);
    const { data, error } = await sb.rpc("reabrir_teste_passe");
    setReabrindo(false);
    if (error || !data) return;
    definirTeste(Date.parse(data as string));
    evento("teste_passe_reaberto");
    setJanela(null);
  };

  const blocos: { chave: string; peso: number; el: React.ReactNode }[] = [];
  const peso = (...m: string[]) => m.reduce((s, k) => s + (numeros?.motivos?.[k] ?? 0), 0);

  if (naMesa)
    blocos.push({
      chave: "valor",
      peso: peso("valor", "ranking", "garagem"),
      el: (
        <button className="motivo" onClick={() => passe.abrir("valor")}>
          <Coins size={18} aria-hidden />
          <span>
            <b>{curto(naMesa.total)} parados em Leonida</b>
            <small>
              É quanto valem na venda os {naMesa.n} carros raros que você ainda não pegou. O Passe mostra quais valem mais e onde estão.
            </small>
          </span>
          <Lock size={14} aria-hidden />
        </button>
      ),
    });

  if (progresso)
    blocos.push({
      chave: "rota",
      peso: peso("rota", "pinos", "plano"),
      el: (
        <div className="motivo motivo--rota">
          <Route size={18} aria-hidden />
          <span>
            <b>
              Você achou {progresso.feitos} de {progresso.total} · {progresso.nome}
            </b>
            <small>O próximo mais perto está a {metros(progresso.perto)} do seu último achado.</small>
            <ol className="motivo__rota plano-borrado" aria-hidden>
              {progresso.proximos.map((p, i) => (
                <li key={p.id}>
                  {i + 1}. {p.nome ?? progresso.nome}
                </li>
              ))}
            </ol>
            <button className="chip chip-passe" onClick={() => passe.abrir("rota")}>
              <Lock size={13} strokeWidth={2.5} aria-hidden /> Liberar esta rota
            </button>
          </span>
        </div>
      ),
    });

  if (janela?.pode && testeAte < Date.now())
    blocos.push({
      chave: "teste",
      peso: Infinity,
      el: (
        <button className="motivo motivo--teste" onClick={reabrir} disabled={reabrindo}>
          <Timer size={18} aria-hidden />
          <span>
            <b>Teste o Passe de novo, grátis: {janela.nome}</b>
            <small>Vale uma vez, até {new Date(janela.fim).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}. Liga na hora, sem cartão.</small>
          </span>
        </button>
      ),
    });

  if (!blocos.length) return null;
  blocos.sort((a, b) => b.peso - a.peso);

  return (
    <section className="motivos-passe" aria-label="O que o Passe libera para você">
      {blocos.map((b) => (
        <div key={b.chave}>{b.el}</div>
      ))}
      {numeros && numeros.contas > 20 && (
        <p className="motivos-passe__social">
          <Users size={13} aria-hidden /> {formatarNumero(numeros.contas)} contas no Rota Leonida, {formatarNumero(numeros.achados)} achados
          marcados.
        </p>
      )}
    </section>
  );
}
