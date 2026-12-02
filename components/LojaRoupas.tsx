"use client";
// Bloco "O que tem nesta loja" no cartão de lojas de roupa, salões e estúdios de tatuagem.
// Dados do GTAFits (uso autorizado), carregados só quando o cartão é de uma dessas lojas.
import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, ExternalLink, Search } from "lucide-react";
import { progresso, useAchados } from "@/lib/progresso";
import { formatarNumero, normalizar } from "@/lib/texto";

type Peca = [nome: string, tipo: string | null, personagem: "J" | "L" | null, slug: string, img: string | null];

// Imagens exibidas direto do CDN do GTAFits (uso autorizado); se não carregar, a miniatura some
const CDN = "https://cdn.gtafits.com/gta6/items/";
const urlImagem = (img: string | null) =>
  img ? `${CDN}${img.startsWith("i:") ? "icons-v1" : "renders-v1/256"}/${img.slice(2)}.webp` : null;
interface Dados {
  pecas: Peca[];
  lojas: Record<string, { nome: string; estilo: string; pecas: number[] }>;
}
let cache: Promise<Dados | null> | null = null;
const carregar = (): Promise<Dados | null> =>
  (cache ??= fetch("/data/pecas.json")
    .then((r): Promise<Dados | null> => (r.ok ? r.json() : Promise.resolve(null)))
    .catch((): null => null));

const CHAVE = (slug: string) => `peca:${slug}`;
const POR_VEZ = 80;

export function LojaRoupas({ id, nomePonto }: { id: string; nomePonto: string | null }) {
  const [dados, setDados] = useState<Dados | null>(null);
  const [aberta, setAberta] = useState(false);
  const [quem, setQuem] = useState<"" | "J" | "L">("");
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(POR_VEZ);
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
      .sort((a, b) => (a[1] ?? "").localeCompare(b[1] ?? "") || a[0].localeCompare(b[0]));
  }, [dados, loja, quem, busca]);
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
                  {urlImagem(p[4]) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      className="peca-foto"
                      src={urlImagem(p[4])!}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      width={56}
                      height={56}
                      onError={(e) => ((e.target as HTMLImageElement).style.visibility = "hidden")}
                    />
                  ) : (
                    <span className="peca-foto" aria-hidden />
                  )}
                  <span className="peca-nome">
                    <b>{p[0]}</b>
                    <small>{p[1] ?? "Item"}</small>
                  </span>
                  {p[2] && <span className={`selo-personagem p-${p[2]}`}>{p[2] === "J" ? "Jason" : "Lucia"}</span>}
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
        Itens e fotos no GTAFits <ExternalLink size={12} aria-hidden />
      </a>
    </div>
  );
}
