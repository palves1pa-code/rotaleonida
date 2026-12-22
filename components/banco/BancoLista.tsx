"use client";
// Lista do banco de veículos e armas: filtro por classe, busca, ordem, grade ou lista, cartão com atributos.
import Link from "next/link";
import { useMemo, useState } from "react";
import { Car, LayoutGrid, List, Lock, Search, Star } from "lucide-react";
import { SilhuetaArma } from "@/components/arsenal/SilhuetaArma";
import type { ItemLista } from "@/lib/servidor/catalogo";
import { formatarNumero } from "@/lib/texto";
import { passe, useBloqueado } from "@/lib/passe";
import { evento } from "@/lib/eventos";
import { CORES_ATR } from "./cores";

const POR_PAGINA = 48;
const sem = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const um = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

interface Props {
  itens: ItemLista[];
  tipo: "veiculo" | "arma";
  atributos: string[];
  base: string;
}

export function BarraAtributo({ nome, valor, cor }: { nome: string; valor: number | null; cor: string }) {
  return (
    <div className="banco-atr">
      <span>{nome}</span>
      <b>{valor == null ? "—" : `${um(valor)} / 10`}</b>
      <span className="banco-atr__trilho" aria-hidden>
        <i style={{ width: `${(valor ?? 0) * 10}%`, background: cor }} />
      </span>
    </div>
  );
}

export function FotoItem({ foto, silhueta, nome, tipo, grande = false }: { foto: string | null; silhueta?: string; nome: string; tipo: "veiculo" | "arma"; grande?: boolean }) {
  if (foto)
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={`banco-foto ${tipo === "arma" ? "banco-foto--arma" : ""}`} src={foto} alt={nome} loading={grande ? "eager" : "lazy"} decoding="async" width={640} height={360} />;
  return (
    <span className={`banco-foto banco-foto--vazia ${tipo === "arma" ? "banco-foto--arma" : ""}`} aria-hidden>
      {tipo === "arma" ? <SilhuetaArma tipo={silhueta ?? ""} largura={grande ? 300 : 200} /> : <Car size={grande ? 90 : 56} strokeWidth={1.3} />}
    </span>
  );
}

export function BancoLista({ itens, tipo, atributos, base }: Props) {
  const bloqueado = useBloqueado();
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState("");
  const [so, setSo] = useState<"" | "standout" | "comuns">("");
  const [ordem, setOrdem] = useState("nome");
  const [vista, setVista] = useState<"grade" | "lista">("grade");
  const [qtd, setQtd] = useState(POR_PAGINA);
  const grupos = useMemo(() => {
    const m = new Map<string, number>();
    itens.forEach((i) => m.set(i.grupo, (m.get(i.grupo) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [itens]);
  const temStandout = itens.some((i) => i.standout);
  const rotuloValor = tipo === "veiculo" ? "Vale na venda" : "Preço na loja";
  const valorPago = tipo === "veiculo";

  const lista = useMemo(() => {
    const q = sem(busca.trim());
    const r = itens.filter(
      (i) => (!grupo || i.grupo === grupo) && (!so || (so === "standout" ? i.standout : !i.standout)) && (!q || sem(i.nome).includes(q)),
    );
    const idx = Number(ordem.replace("atr", ""));
    if (ordem.startsWith("atr")) r.sort((a, b) => (b.stats[idx] ?? -1) - (a.stats[idx] ?? -1) || a.nome.localeCompare(b.nome));
    else if (ordem === "valor") r.sort((a, b) => (b.valor ?? -1) - (a.valor ?? -1));
    else {
      // em ordem alfabética, mas quem já tem os atributos do jogo vem antes
      const tem = (i: ItemLista) => (i.stats.some((s) => s != null) ? 0 : 1);
      r.sort((a, b) => tem(a) - tem(b) || a.nome.localeCompare(b.nome));
    }
    return r;
  }, [itens, grupo, so, busca, ordem]);

  const mudarOrdem = (v: string) => {
    if (v === "valor" && valorPago && bloqueado) return passe.abrir("valor");
    setOrdem(v);
    evento("banco_ordem", { tipo, ordem: v });
  };
  const valor = (i: ItemLista) =>
    i.valor == null ? (
      "—"
    ) : valorPago && bloqueado ? (
      <span className="plano-borrado" aria-hidden>
        $••.•••
      </span>
    ) : (
      `$${formatarNumero(i.valor)}`
    );

  return (
    <div className={`banco banco--${vista}`}>
      <div className="banco-barra">
        <label className="busca banco-busca">
          <Search size={16} aria-hidden />
          <input type="search" value={busca} onChange={(e) => (setBusca(e.target.value), setQtd(POR_PAGINA))} placeholder={tipo === "veiculo" ? "Buscar veículo" : "Buscar arma"} aria-label="Buscar pelo nome" />
        </label>
        <select value={ordem} onChange={(e) => mudarOrdem(e.target.value)} aria-label="Ordenar">
          <option value="nome">Nome (A-Z)</option>
          {atributos.map((a, k) => (
            <option key={a} value={`atr${k}`}>
              Maior {a.toLowerCase()}
            </option>
          ))}
          <option value="valor">
            {tipo === "veiculo" ? "Maior valor de venda" : "Maior preço"}
            {valorPago && bloqueado ? " (Passe)" : ""}
          </option>
        </select>
        <div className="banco-vista" role="group" aria-label="Como mostrar">
          <button className="chip chip-mini" aria-pressed={vista === "grade"} onClick={() => setVista("grade")}>
            <LayoutGrid size={14} aria-hidden /> Grade
          </button>
          <button className="chip chip-mini" aria-pressed={vista === "lista"} onClick={() => setVista("lista")}>
            <List size={14} aria-hidden /> Lista
          </button>
        </div>
      </div>
      {temStandout && (
        <div className="filtro-tipos" role="group" aria-label="Standouts">
          {([["", "Todos"], ["standout", "Standouts"], ["comuns", "Modelos comuns"]] as const).map(([v, n]) => (
            <button key={v} className="chip chip-mini" aria-pressed={so === v} onClick={() => (setSo(v), setQtd(POR_PAGINA))}>
              {v === "standout" && <Star size={12} aria-hidden />} {n}
            </button>
          ))}
        </div>
      )}
      <div className="filtro-tipos banco-grupos" role="group" aria-label="Filtrar por classe">
        <button className="chip chip-mini" aria-pressed={!grupo} onClick={() => setGrupo("")}>
          Todas <span className="chip-conta">{itens.length}</span>
        </button>
        {grupos.map(([g, n]) => (
          <button key={g} className="chip chip-mini" aria-pressed={grupo === g} onClick={() => (setGrupo(grupo === g ? "" : g), setQtd(POR_PAGINA))}>
            {g} <span className="chip-conta">{n}</span>
          </button>
        ))}
      </div>
      <p className="banco-conta">
        Mostrando {Math.min(qtd, lista.length)} de {lista.length}
      </p>

      {vista === "grade" ? (
        <ul className="banco-grade">
          {lista.slice(0, qtd).map((i) => (
            <li key={i.id}>
              <Link prefetch={false} href={`${base}/${i.id}`} className="banco-cartao">
                <FotoItem foto={i.foto} silhueta={i.silhueta} nome={i.nome} tipo={tipo} />
                <div className="banco-cartao__corpo">
                  <span className="banco-pilula">
                    {i.standout && <Star size={11} aria-label="Standout" />} {i.grupo}
                  </span>
                  <h3>{i.nome}</h3>
                  {i.stats.some((s) => s != null) ? (
                    atributos.map((a, k) => <BarraAtributo key={a} nome={a} valor={i.stats[k]} cor={CORES_ATR[k]} />)
                  ) : (
                    <p className="dica">Atributos ainda não publicados.</p>
                  )}
                  <dl className="banco-mini">
                    <div>
                      <dt>{rotuloValor}</dt>
                      <dd>{valor(i)}</dd>
                    </div>
                    {i.extra && (
                      <div>
                        <dt>{tipo === "veiculo" ? "Época" : "Carregador"}</dt>
                        <dd>{i.extra}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="banco-tabela-rolagem">
          <table className="banco-tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Classe</th>
                {atributos.map((a) => (
                  <th key={a}>{a}</th>
                ))}
                <th>{rotuloValor}</th>
              </tr>
            </thead>
            <tbody>
              {lista.slice(0, qtd).map((i) => (
                <tr key={i.id}>
                  <td>
                    <Link prefetch={false} href={`${base}/${i.id}`}>
                      {i.standout && <Star size={11} aria-label="Standout" />} {i.nome}
                    </Link>
                  </td>
                  <td>{i.grupo}</td>
                  {atributos.map((a, k) => (
                    <td key={a}>{i.stats[k] == null ? "—" : um(i.stats[k] as number)}</td>
                  ))}
                  <td>{valor(i)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {lista.length > qtd && (
        <button className="btn banco-mais" onClick={() => setQtd(qtd + POR_PAGINA)}>
          Ver mais {Math.min(POR_PAGINA, lista.length - qtd)}
        </button>
      )}
      {valorPago && bloqueado && (
        <button className="chip chip-passe" onClick={() => passe.abrir("valor")}>
          <Lock size={13} strokeWidth={2.5} aria-hidden /> Ver quanto cada carro vale na venda
          <span className="passe-mini">Passe</span>
        </button>
      )}
    </div>
  );
}
