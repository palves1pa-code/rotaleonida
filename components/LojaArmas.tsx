"use client";
// Bloco "Nesta loja" no cartão de lojas de armas: estoque, serviços e armas exclusivas
// vendidas ali (Map Genie, uso autorizado). Carregado só quando o cartão é de uma loja.
import { urlDados } from "@/lib/versao";
import { useEffect, useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import { urlFotoRaro } from "@/lib/raros";

interface Loja {
  nome: string;
  estoque: string | null;
  servicos: string[];
  exclusivas: { id: string; nome: string; slug: string | null; preco: string }[];
  link: string;
}
type Tabela = Record<string, Loja>;
let cache: Promise<Tabela> | null = null;
const carregar = (): Promise<Tabela> =>
  (cache ??= fetch(urlDados("lojas.json"))
    .then((r): Promise<Tabela> => (r.ok ? r.json() : Promise.resolve({})))
    .catch((): Tabela => ({})));

export function LojaArmas({ id, nomePonto }: { id: string; nomePonto: string | null }) {
  const [loja, setLoja] = useState<Loja | null>(null);
  const [aberta, setAberta] = useState(false);
  useEffect(() => {
    let vivo = true;
    setAberta(false);
    carregar().then((t) => vivo && setLoja(t[id] ?? null));
    return () => {
      vivo = false;
    };
  }, [id]);
  if (!loja) return null;
  const n = loja.exclusivas.length;
  return (
    <div className="cartao-real ficha-raro loja-armas">
      <span className="rotulo-placa">Nesta loja</span>
      {nomePonto && loja.nome !== nomePonto && <span className="dica">No jogo: {loja.nome}</span>}
      <dl className="ficha-campos">
        {loja.estoque && (
          <div>
            <dt>Estoque</dt>
            <dd>{loja.estoque}</dd>
          </div>
        )}
        {loja.servicos.length > 0 && (
          <div>
            <dt>Serviços</dt>
            <dd>{loja.servicos.join(", ")}</dd>
          </div>
        )}
      </dl>
      {n > 0 && (
        <>
          <button className="btn btn-principal btn-loja" aria-expanded={aberta} onClick={() => setAberta((v) => !v)}>
            {n === 1 ? "Arma exclusiva" : `${n} armas exclusivas`} daqui
            <ChevronDown size={18} aria-hidden style={{ transform: aberta ? "rotate(180deg)" : undefined }} />
          </button>
          {aberta && (
            <ul className="lista-loja">
              {loja.exclusivas.map((a) => (
                <li key={a.id}>
                  <a href={a.slug ? `/?p=${a.slug}` : undefined}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={urlFotoRaro(a.id)} alt="" loading="lazy" width={72} height={41} />
                    <b>{a.nome}</b>
                    <span>{a.preco}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <p className="dica">
        Armas comuns: o estoque varia pelo tipo da loja; a lista completa de cada tipo ainda não tem fonte confirmada.
      </p>
      <a href={loja.link} target="_blank" rel="noopener noreferrer">
        Ver no Map Genie <ExternalLink size={12} aria-hidden />
      </a>
    </div>
  );
}
