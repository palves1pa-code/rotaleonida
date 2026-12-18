"use client";
// Bloco "O que tem nesta loja" no cartão de lojas de roupa, salões e estúdios de tatuagem.
// Dados do GTAFits (uso autorizado), carregados só quando o cartão é de uma dessas lojas.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, ExternalLink, Search } from "lucide-react";
import { progresso, useAchados } from "@/lib/progresso";
import { formatarNumero, normalizar } from "@/lib/texto";
import { urlDados } from "@/lib/versao";
import { midia } from "@/lib/site";

type Peca = [nome: string, tipo: string | null, personagem: "J" | "L" | null, slug: string, foto: string | null, preco: number | null, grupo: string | null];

// p[4]: arquivo da imagem em /pecas (hospedada aqui, sem hotlink); p[5]: preço no jogo. Ambos do GTAFits.
interface Dados {
  pecas: Peca[];
  lojas: Record<string, { nome: string; estilo: string; pecas: number[] }>;
}
let cache: Promise<Dados | null> | null = null;
const carregar = (): Promise<Dados | null> =>
  (cache ??= fetch(urlDados("pecas.json"))
    .then((r): Promise<Dados | null> => (r.ok ? r.json() : Promise.resolve(null)))
    .catch((): null => null));

// Mesmos slugs de lib/roupas.ts (GRUPOS), para o link da página de cada peça
const GRUPO_SLUG: Record<string, string> = {
  Tops: "parte-de-cima", Bottoms: "parte-de-baixo", "One Pieces": "vestidos-e-macacoes", Footwear: "calcados",
  Accessories: "acessorios", Tattoos: "tatuagens", Hair: "cabelos", Makeup: "maquiagem", Piercings: "piercings", Grillz: "grillz", Other: "outros",
};
const CHAVE = (slug: string) => `peca:${slug}`;
const POR_VEZ = 80;

export function LojaRoupas({ id, nomePonto }: { id: string; nomePonto: string | null }) {
  const [dados, setDados] = useState<Dados | null>(null);
  const [aberta, setAberta] = useState(false);
  const [quem, setQuem] = useState<"" | "J" | "L">("");
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(POR_VEZ);
  const [ordem, setOrdem] = useState<"tipo" | "barato" | "caro">("tipo");
  const achados = useAchados();
  useEffect(() => {
    let vivo = true;
    setAberta(false);
    setBusca("");
    setLimite(POR_VEZ);
    carregar().then((d) => vivo && setDados(d));
    return () => {
      vivo = false;
    };
  }, [id]);
  const loja = dados?.lojas[id];
  const lista = useMemo(() => {
    if (!dados || !loja) return [];
    const t = normalizar(busca);
    return loja.pecas
      .map((i) => dados.pecas[i])
      .filter((p) => (!quem || p[2] === quem || p[2] === null) && (!t || normalizar(`${p[0]} ${p[1] ?? ""}`).includes(t)))
      .sort((a, b) =>
        ordem === "tipo"
          ? (a[1] ?? "").localeCompare(b[1] ?? "") || a[0].localeCompare(b[0])
          : (a[5] == null ? 1 : 0) - (b[5] == null ? 1 : 0) || // sem preço sempre no fim
            (ordem === "barato" ? 1 : -1) * ((a[5] ?? 0) - (b[5] ?? 0)) ||
            a[0].localeCompare(b[0])
      );
  }, [dados, loja, quem, busca, ordem]);
  const temPreco = useMemo(() => !!dados && !!loja && loja.pecas.some((i) => dados.pecas[i][5] != null), [dados, loja]);
  if (!loja || !loja.pecas.length) return null;
  const tenho = loja.pecas.filter((i) => achados.has(CHAVE(dados!.pecas[i][3]))).length;

  return (
    <div className="cartao-real ficha-raro loja-roupas">
      <span className="rotulo-placa">O que tem nesta loja</span>
      {nomePonto && loja.nome !== nomePonto && <span className="dica">No jogo: {loja.nome}</span>}
      <dl className="ficha-campos">
        <div>
          <dt>Estilo</dt>
          <dd>{loja.estilo}</dd>
        </div>
        <div>
          <dt>Itens</dt>
          <dd>
            {formatarNumero(loja.pecas.length)} · você tem {formatarNumero(tenho)}
          </dd>
        </div>
      </dl>
      <button className="btn btn-principal btn-loja" aria-expanded={aberta} onClick={() => setAberta((v) => !v)}>
        Ver os {formatarNumero(loja.pecas.length)} itens desta loja
        <ChevronDown size={18} aria-hidden style={{ transform: aberta ? "rotate(180deg)" : undefined }} />
      </button>
      {aberta && (
        <>
          <div className="filtros">
            {(
              [
                ["", "Todos"],
                ["J", "Jason"],
                ["L", "Lucia"],
              ] as const
            ).map(([v, nome]) => (
              <button key={v} className="chip chip-mini" aria-pressed={quem === v} onClick={() => setQuem(v)}>
                {nome}
              </button>
            ))}
          </div>
          {temPreco && (
            <div className="filtros">
              {(
                [
                  ["tipo", "Por tipo"],
                  ["barato", "Mais baratas"],
                  ["caro", "Mais caras"],
                ] as const
              ).map(([v, nome]) => (
                <button key={v} className="chip chip-mini" aria-pressed={ordem === v} onClick={() => setOrdem(v)}>
                  {nome}
                </button>
              ))}
            </div>
          )}
          <label className="busca busca-loja">
            <Search size={16} aria-hidden />
            <input type="search" placeholder="Buscar peça ou tipo…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar nesta loja" />
          </label>
          <ul className="lista-pecas">
            {lista.slice(0, limite).map((p) => {
              const tem = achados.has(CHAVE(p[3]));
              return (
                <li key={p[3]}>
                  <button
                    className={`caixa ${tem ? "marcada" : ""}`}
                    onClick={() => progresso.definir(CHAVE(p[3]), !tem)}
                    aria-pressed={tem}
                    aria-label={`Marcar que tenho: ${p[0]}`}
                    title="Tenho"
                  >
                    {tem && <Check size={14} strokeWidth={3} />}
                  </button>
                  {p[4] && <img className="peca-foto" src={midia(`/pecas/${p[4]}.webp`)} alt="" width={48} height={48} loading="lazy" decoding="async" />}
                  <span className="peca-nome">
                    <b>
                      <Link prefetch={false} href={`/roupas/${GRUPO_SLUG[p[6] ?? "Other"] ?? "outros"}/${p[3]}`}>{p[0]}</Link>
                    </b>
                    <small>{p[1] ?? "Item"}</small>
                  </span>
                  {p[2] && <span className={`selo-personagem p-${p[2]}`}>{p[2] === "J" ? "Jason" : "Lucia"}</span>}
                  {p[5] != null && <span className="peca-preco">${formatarNumero(p[5])}</span>}
                </li>
              );
            })}
          </ul>
          {lista.length > limite && (
            <button className="chip chip-mini" onClick={() => setLimite((n) => n + POR_VEZ)}>
              Mostrar mais ({formatarNumero(lista.length - limite)})
            </button>
          )}
          {!lista.length && <p className="dica">Nada encontrado com esse filtro.</p>}
        </>
      )}
      <a href="https://gtafits.com/pt-br/items" target="_blank" rel="noopener noreferrer">
        Itens, fotos e preços: GTAFits <ExternalLink size={12} aria-hidden />
      </a>
    </div>
  );
}
