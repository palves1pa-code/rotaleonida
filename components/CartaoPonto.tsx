"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ExternalLink, MapPin, Share2, X } from "lucide-react";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { localPonto, nomeCondado, tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { urlFoto } from "@/lib/site";
import { IconeCategoria } from "./IconeCategoria";

interface Props {
  ponto: PontoCliente;
  achado: boolean;
  onFechar(): void;
  onAlternarAchado(): void;
}

export function linkMapsReal(p: { realNome: string | null; realEndereco: string | null }) {
  const q = [p.realNome, p.realEndereco].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function CartaoPonto({ ponto: p, achado, onFechar, onAlternarAchado }: Props) {
  const cat = CATEGORIA_POR_ID[p.categoria];
  const [copiado, setCopiado] = useState(false);
  const fotos = [
    p.fotoJogo && { tipo: "No jogo", src: urlFoto(`${p.id.replace(/^gtadb-/, "")},ig`) },
    p.fotoReal && { tipo: "Na vida real", src: urlFoto(`${p.id.replace(/^gtadb-/, "")},rl`) },
  ].filter((f): f is { tipo: string; src: string } => !!f && !!f.src);

  async function compartilhar() {
    const url = `${window.location.origin}/?p=${p.slug}`;
    const dados = { title: `${tituloPonto(p)} · Rota Leonida`, url };
    if (navigator.share) {
      try {
        await navigator.share(dados);
        return;
      } catch {
        /* cancelado */
      }
    }
    await navigator.clipboard?.writeText(url);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <article className="cartao" aria-label={tituloPonto(p)} style={{ "--cor": cat.cor } as React.CSSProperties}>
      <button className="icone-btn cartao-fechar" onClick={onFechar} aria-label="Fechar">
        <X size={20} />
      </button>

      <div className="cartao-cat">
        <IconeCategoria id={p.categoria} tamanho={14} />
        {cat.singular}
      </div>
      <h2>{tituloPonto(p)}</h2>
      <p className="cartao-local">
        <MapPin size={14} aria-hidden /> {localPonto(p)}
        {p.condado && <span className="cartao-condado"> · {nomeCondado(p.condado)}</span>}
      </p>

      {(p.interior || p.demolido || p.fechado || p.naoConfirmado) && (
        <ul className="selos">
          {p.interior && <li className="selo-bom">Dá para entrar</li>}
          {p.naoConfirmado && <li>Identificação não confirmada</li>}
          {p.demolido && <li>Demolido na vida real</li>}
          {p.fechado && <li>Fechado na vida real</li>}
        </ul>
      )}

      {fotos.length > 0 && (
        <div className="cartao-fotos">
          {fotos.map((f) => (
            <figure key={f.tipo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt={`${tituloPonto(p)}: ${f.tipo.toLowerCase()}`} loading="lazy" />
              <figcaption>{f.tipo}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {(p.realNome || p.realEndereco) && (
        <div className="cartao-real">
          <span className="rotulo" title="Prédio ou lugar da Flórida que serviu de modelo para este local do jogo, identificado pela comunidade de mapeamento">
            Inspirado na vida real (Flórida)
          </span>
          {p.realNome && <b>{p.realNome}</b>}
          {p.realEndereco && <span>{p.realEndereco}</span>}
          <a href={linkMapsReal(p)} target="_blank" rel="noopener noreferrer">
            Ver no Google Maps <ExternalLink size={12} aria-hidden />
          </a>
        </div>
      )}

      <div className="cartao-acoes">
        <button className={`btn-achado ${achado ? "feito" : ""}`} onClick={onAlternarAchado} aria-pressed={achado}>
          <Check size={18} aria-hidden />
          {achado ? "Achado!" : "Marcar como achado"}
        </button>
        <button className="icone-btn" onClick={compartilhar} aria-label="Compartilhar">
          <Share2 size={18} />
        </button>
      </div>
      {copiado && <p className="dica">Link copiado!</p>}
      <p className="cartao-rodape">
        {p.temPagina && (
          <>
            <Link href={`/local/${p.slug}`}>Página do local</Link> ·{" "}
          </>
        )}
        Fonte: <a href="https://map.gtadb.org" target="_blank" rel="noopener noreferrer">gtadb.org</a> (CC BY 4.0)
      </p>
    </article>
  );
}
