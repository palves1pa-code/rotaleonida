"use client";
// Montador de outfit: escolher peças, ver o custo total, as lojas a visitar e traçar a rota no mapa.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, Copy, ImageDown, Map as IconeMapa, Plus, Route, Search, Shirt, Trash2, X, Pencil } from "lucide-react";
import { evento } from "@/lib/eventos";
import { linkOutfit, lerLink, outfit, substituidas, useOutfit } from "@/lib/outfit";
import { formatarNumero, normalizar } from "@/lib/texto";
import { urlDados } from "@/lib/versao";
import { FiltroTipos, contarTipos } from "./FiltroTipos";
import { midia } from "@/lib/site";

type Bruta = [string, string | null, "J" | "L" | null, string, string | null, number | null, string | null];
type LojaBruta = { nome: string; estilo: string; pecas: number[]; slug: string; onde: string | null };
interface GrupoMin {
  tag: string;
  slug: string;
  nome: string;
}
interface Item {
  nome: string;
  tipo: string;
  quem: "J" | "L" | null;
  slug: string;
  foto: string | null;
  preco: number | null;
  grupo: string;
  lojas: string[]; // chaves de lojas
}
const POR_VEZ = 48;

export function OutfitApp({ grupos }: { grupos: GrupoMin[] }) {
  const [dados, setDados] = useState<{ itens: Item[]; lojas: Record<string, LojaBruta> } | null>(null);
  const [grupo, setGrupoBruto] = useState(grupos[0]?.tag ?? "");
  const [tipo, setTipo] = useState("");
  const setGrupo = (g: string) => {
    setGrupoBruto(g);
    setTipo("");
  };
  const [quem, setQuem] = useState<"J" | "L">("J");
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(POR_VEZ);
  const [copiado, setCopiado] = useState(false);
  const atual = useOutfit();

  useEffect(() => {
    fetch(urlDados("pecas.json"))
      .then((r) => r.json())
      .then((d: { pecas: Bruta[]; lojas: Record<string, LojaBruta> }) => {
        const lojasDe: string[][] = d.pecas.map(() => []);
        for (const [k, l] of Object.entries(d.lojas)) for (const i of l.pecas) lojasDe[i]?.push(k);
        const itens = d.pecas.map((p, i) => ({
          nome: p[0], tipo: p[1] ?? "Item", quem: p[2], slug: p[3], foto: p[4], preco: p[5], grupo: p[6] ?? "Other", lojas: lojasDe[i],
        }));
        setDados({ itens, lojas: d.lojas });
      })
      .catch(() => setDados({ itens: [], lojas: {} }));
    // outfit compartilhado por link
    const doLink = lerLink(window.location.hash);
    if (doLink) {
      outfit.definir(doLink);
      history.replaceState(null, "", window.location.pathname);
    }
  }, []);
  useEffect(() => setLimite(POR_VEZ), [grupo, tipo, quem, busca]);

  const porSlug = useMemo(() => new Map((dados?.itens ?? []).map((i) => [i.slug, i])), [dados]);
  const escolhidos = atual.pecas.map((s) => porSlug.get(s)).filter((i): i is Item => !!i);
  const selecionado = new Set(atual.pecas);

  // Personagem do outfit: o da primeira peça exclusiva escolhida (se houver)
  useEffect(() => {
    const exclusiva = escolhidos.find((i) => i.quem);
    if (exclusiva?.quem) setQuem(exclusiva.quem);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dados, atual.nome]);

  const lista = useMemo(() => {
    if (!dados) return [];
    const t = normalizar(busca);
    return dados.itens
      .filter((i) => (t ? true : i.grupo === grupo && (!tipo || i.tipo === tipo)) && (!i.quem || i.quem === quem) && (!t || normalizar(`${i.nome} ${i.tipo}`).includes(t)))
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }, [dados, grupo, tipo, quem, busca]);
  const tipos = useMemo(
    () => (dados ? contarTipos(dados.itens.filter((i) => i.grupo === grupo && (!i.quem || i.quem === quem)).map((i) => i.tipo)) : []),
    [dados, grupo, quem],
  );

  const alternar = (i: Item) => {
    if (selecionado.has(i.slug)) return outfit.tirar(i.slug);
    outfit.por(i.slug, substituidas({ grupo: i.grupo, tipo: i.tipo }, atual.pecas, (s) => porSlug.get(s)));
  };

  // Custo e lojas: escolhe o menor conjunto de lojas que vende tudo (guloso), depois agrupa as peças
  const total = escolhidos.reduce((s, i) => s + (i.preco ?? 0), 0);
  const semPreco = escolhidos.filter((i) => i.preco == null).length;
  const visitas = useMemo(() => {
    if (!dados) return { paradas: [] as { loja: LojaBruta; itens: Item[] }[], semLoja: [] as Item[] };
    const resta = new Set(escolhidos.filter((i) => i.lojas.length));
    const paradas: { loja: LojaBruta; itens: Item[] }[] = [];
    while (resta.size) {
      const conta = new Map<string, number>();
      for (const i of resta) for (const k of i.lojas) conta.set(k, (conta.get(k) ?? 0) + 1);
      const [melhor] = [...conta.entries()].sort((a, b) => b[1] - a[1])[0];
      const itens = [...resta].filter((i) => i.lojas.includes(melhor));
      itens.forEach((i) => resta.delete(i));
      paradas.push({ loja: dados.lojas[melhor], itens });
    }
    return { paradas, semLoja: escolhidos.filter((i) => !i.lojas.length) };
  }, [dados, escolhidos]);

  const hrefRota =
    visitas.paradas.length >= 2
      ? `/?rota=${visitas.paradas.map((p) => p.loja.slug).join(",")}&titulo=${encodeURIComponent(atual.nome)}`
      : visitas.paradas.length === 1
        ? `/?p=${visitas.paradas[0].loja.slug}`
        : null;

  const [gerando, setGerando] = useState(false);
  /** Imagem do outfit: no celular abre o menu de compartilhar; no computador baixa o arquivo */
  const compartilharImagem = async () => {
    setGerando(true);
    evento("outfit_imagem");
    try {
      const r = await fetch(`/outfit/cartao?n=${encodeURIComponent(atual.nome)}&p=${atual.pecas.map(encodeURIComponent).join(",")}`);
      const blob = await r.blob();
      const nomeArq = `${atual.nome.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "outfit"}-rota-leonida.png`;
      const arquivo = new File([blob], nomeArq, { type: "image/png" });
      if (navigator.canShare?.({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], text: `${atual.nome} no GTA 6: ${linkOutfit(atual)}` }).catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = nomeArq;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
    } finally {
      setGerando(false);
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(linkOutfit(atual));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {}
  };

  return (
    <div className="outfit-app">
      <section className="outfit-resumo" id="seu-outfit" aria-label="Seu outfit">
        <span className="outfit-rotulo">Seu outfit</span>
        <label className="outfit-nome-campo">
          <input className="outfit-nome" value={atual.nome} onChange={(e) => outfit.renomear(e.target.value)} aria-label="Nome do outfit (toque para mudar)" maxLength={40} />
          <Pencil size={15} aria-hidden />
        </label>
        {!escolhidos.length ? (
          <div className="outfit-vazio">
            <Shirt size={28} aria-hidden />
            <p>
              <b>Nenhuma peça ainda.</b> Toque nas peças ao lado para vestir. Calça, calçado e corte de cabelo trocam sozinhos quando você
              escolhe outro. O nome acima é seu: toque para mudar.
            </p>
          </div>
        ) : (
          <>
            <ul className="outfit-itens">
              {escolhidos.map((i) => (
                <li key={i.slug}>
                  {i.foto ? <img src={midia(`/pecas/${i.foto}.webp`)} alt="" width={40} height={40} /> : <span className="outfit-sem-foto"><Shirt size={18} /></span>}
                  <span className="outfit-item-txt">
                    <b>{i.nome}</b>
                    <small>{i.tipo}</small>
                  </span>
                  <span className="peca-preco">{i.preco != null ? `$${formatarNumero(i.preco)}` : "—"}</span>
                  <button className="icone-btn" onClick={() => outfit.tirar(i.slug)} aria-label={`Tirar ${i.nome}`}>
                    <X size={16} />
                  </button>
                </li>
              ))}
            </ul>
            <p className="outfit-total">
              <span>Total</span>
              <b>${formatarNumero(total)}</b>
            </p>
            {semPreco > 0 && <p className="dica">{semPreco === 1 ? "1 peça sem preço informado" : `${semPreco} peças sem preço informado`} (fora do total).</p>}

            <h3 className="rl-section-title">
              {visitas.paradas.length === 1 ? "Loja para visitar" : `${visitas.paradas.length} lojas para visitar`}
            </h3>
            <ol className="outfit-lojas">
              {visitas.paradas.map(({ loja, itens }) => (
                <li key={loja.slug}>
                  <span className="outfit-loja-topo">
                    <b>{loja.nome}</b>
                    <span className="peca-preco">${formatarNumero(itens.reduce((s, i) => s + (i.preco ?? 0), 0))}</span>
                  </span>
                  <small>
                    {[loja.estilo, loja.onde].filter(Boolean).join(" · ")} — {itens.map((i) => i.nome).join(", ")}
                  </small>
                </li>
              ))}
            </ol>
            {visitas.semLoja.length > 0 && <p className="dica">Sem loja conhecida: {visitas.semLoja.map((i) => i.nome).join(", ")}.</p>}

            <div className="outfit-acoes">
              {hrefRota && (
                <Link prefetch={false} className="btn btn-principal" href={hrefRota}>
                  {visitas.paradas.length >= 2 ? <Route size={18} aria-hidden /> : <IconeMapa size={18} aria-hidden />}
                  {visitas.paradas.length >= 2 ? "Traçar rota no mapa" : "Ver a loja no mapa"}
                </Link>
              )}
              <button className="btn" onClick={compartilharImagem} disabled={gerando}>
                <ImageDown size={18} aria-hidden /> {gerando ? "Gerando imagem…" : "Imagem para postar"}
              </button>
              <button className="btn" onClick={copiar}>
                {copiado ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />} {copiado ? "Link copiado" : "Copiar link"}
              </button>
              <button className="btn" onClick={() => outfit.limpar()}>
                <Trash2 size={18} aria-hidden /> Limpar
              </button>
            </div>
          </>
        )}
      </section>

      <section className="outfit-escolha" aria-label="Escolher peças">
        <div className="filtros">
          {(["J", "L"] as const).map((q) => (
            <button key={q} className="chip chip-mini" aria-pressed={quem === q} onClick={() => setQuem(q)}>
              {q === "J" ? "Jason" : "Lucia"}
            </button>
          ))}
        </div>
        <label className="busca">
          <Search size={18} aria-hidden />
          <input type="search" placeholder="Buscar em todas as peças…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar peça" />
        </label>
        {!busca && (
          <div className="filtros">
            {grupos.map((g) => (
              <button key={g.tag} className="chip chip-mini" aria-pressed={grupo === g.tag} onClick={() => setGrupo(g.tag)}>
                {g.nome}
              </button>
            ))}
          </div>
        )}
        {!busca && <FiltroTipos tipos={tipos} atual={tipo} onChange={setTipo} />}
        {!dados ? (
          <p className="dica">Carregando…</p>
        ) : (
          <>
            <div className="grade-pecas grade-escolha">
              {lista.slice(0, limite).map((i) => {
                const tem = selecionado.has(i.slug);
                return (
                  <button key={i.slug} className={`peca-card ${tem ? "peca-card--escolhida" : ""}`} aria-pressed={tem} onClick={() => alternar(i)}>
                    {i.foto ? (
                      <img className="peca-card__foto" src={midia(`/pecas/g/${i.foto}.webp`)} alt="" width={256} height={256} loading="lazy" decoding="async" />
                    ) : (
                      <span className="peca-card__foto peca-card__foto--vazia" aria-hidden>
                        <Shirt size={28} />
                      </span>
                    )}
                    <span className="peca-card__nome">{i.nome}</span>
                    <span className="peca-card__tipo">{i.tipo}</span>
                    <span className="peca-card__meta">
                      {i.preco != null && <span className="peca-preco">${formatarNumero(i.preco)}</span>}
                      <span className="peca-card__acao" aria-hidden>
                        {tem ? <Check size={16} strokeWidth={3} /> : <Plus size={16} />}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {lista.length > limite && (
              <button className="btn btn-mais" onClick={() => setLimite((n) => n + POR_VEZ)}>
                Mostrar mais ({formatarNumero(lista.length - limite)})
              </button>
            )}
            {!lista.length && <p className="dica">Nada encontrado.</p>}
          </>
        )}
      </section>
      {escolhidos.length > 0 && (
        <a className="outfit-barra" href="#seu-outfit">
          <span>
            {escolhidos.length} {escolhidos.length === 1 ? "peça" : "peças"} · {visitas.paradas.length} {visitas.paradas.length === 1 ? "loja" : "lojas"}
          </span>
          <b>${formatarNumero(total)}</b>
          <span className="outfit-barra__ver">Ver outfit</span>
        </a>
      )}
    </div>
  );
}
