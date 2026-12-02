"use client";
// "Ganhar dinheiro": só formas confirmadas pelas fontes (FAQ), com atalhos para o mapa e rotas.
import { useEffect, useMemo, useState } from "react";
import { DollarSign, Route } from "lucide-react";
import { carregarFichas, type FichaRaro } from "@/lib/raros";
import { respostaFaq } from "@/lib/intencoes";
import type { PontoCliente } from "@/lib/pontos-cliente";
import type { CategoriaId } from "@/lib/tipos";
import { formatarNumero } from "@/lib/texto";

const CARROS = new Set(["veiculos-raros", "veiculos-randy", "veiculos-moses"]);
const valor = (f?: FichaRaro) => {
  const v = f?.ficha.find(([k]) => k === "Valor de venda")?.[1];
  return v ? Number(v.replace(/[^\d]/g, "")) || 0 : 0;
};

interface Props {
  pontos: PontoCliente[];
  achados: ReadonlySet<string>;
  onRota(titulo: string, lista: PontoCliente[]): void;
  onMostrar(categorias: CategoriaId[]): void;
}

export function GanharDinheiro({ pontos, achados, onRota, onMostrar }: Props) {
  const [aberto, setAberto] = useState(false);
  const [fichas, setFichas] = useState<Record<string, FichaRaro> | null>(null);
  useEffect(() => {
    if (aberto && !fichas) carregarFichas().then(setFichas);
  }, [aberto, fichas]);

  const carros = useMemo(() => {
    if (!fichas) return [];
    return pontos
      .filter((p) => CARROS.has(p.categoria) && !achados.has(p.id) && valor(fichas[p.id]) > 0)
      .sort((a, b) => valor(fichas[b.id]) - valor(fichas[a.id]))
      .slice(0, 10);
  }, [fichas, pontos, achados]);
  const somaCarros = fichas ? carros.reduce((s, p) => s + valor(fichas[p.id]), 0) : 0;
  const penhores = pontos.filter((p) => p.categoria === "penhores" && !achados.has(p.id));
  const conta = (cats: string[]) => pontos.filter((p) => cats.includes(p.categoria)).length;

  return (
    <details className="rotas-prontas atalho ganhar-dinheiro" onToggle={(e) => setAberto((e.target as HTMLDetailsElement).open)}>
      <summary className="rl-feature">
        <span className="rl-feature__icon">
          <DollarSign size={22} strokeWidth={2.4} aria-hidden />
        </span>
        <span className="rl-feature__txt">
          <span className="rl-feature__title">Rota do dinheiro</span>
          <span className="rl-feature__sub">Carros que valem mais e assaltos, em ordem</span>
        </span>
        <span className="rl-feature__palm menu-palm" aria-hidden />
      </summary>
      <p className="dica">{respostaFaq("ganhar-dinheiro")}</p>

      <h4>1. Vender veículos raros</h4>
      {!fichas ? (
        <p className="dica">Carregando…</p>
      ) : carros.length >= 2 ? (
        <button className="btn btn-principal btn-rota" onClick={() => onRota("Carros mais valiosos que faltam", carros)}>
          <Route size={18} aria-hidden /> Rota pelos {carros.length} mais valiosos (${formatarNumero(somaCarros)})
        </button>
      ) : (
        <p className="dica">Você já achou os carros mais valiosos.</p>
      )}
      <div className="filtros">
        <button className="chip chip-mini" onClick={() => onMostrar(["veiculos-moses"])}>
          Veículos do Moses ({conta(["veiculos-moses"])})
        </button>
        <button className="chip chip-mini" onClick={() => onMostrar(["veiculos-randy"])}>
          Veículos do Randy ({conta(["veiculos-randy"])})
        </button>
        <button className="chip chip-mini" onClick={() => onMostrar(["veiculos-raros"])}>
          Todos os raros ({conta(["veiculos-raros"])})
        </button>
      </div>

      <h4>2. Assaltar lojas</h4>
      <p className="dica">{respostaFaq("roubar-lojas")}</p>
      {penhores.length >= 2 && (
        <button className="btn btn-rota" onClick={() => onRota("Casas de penhores que faltam", penhores)}>
          <Route size={18} aria-hidden /> Rota pelas {penhores.length} casas de penhores que faltam
        </button>
      )}
      <div className="filtros">
        <button className="chip chip-mini" onClick={() => onMostrar(["mercados"])}>
          Lojas de conveniência ({conta(["mercados"])})
        </button>
        <button className="chip chip-mini" onClick={() => onMostrar(["penhores"])}>
          Casas de penhores ({conta(["penhores"])})
        </button>
      </div>

      <p className="dica">
        Ainda sem resposta confirmada: como aumentar o limite da conta no banco e como liberar o planejamento de golpes.
      </p>
    </details>
  );
}
