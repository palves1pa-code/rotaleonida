"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ExternalLink, Share2, Star, X } from "lucide-react";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import type { Missao } from "@/lib/missoes-cliente";
import { urlFotoRaro, useFichaRaro } from "@/lib/raros";
import { LojaArmas } from "./LojaArmas";
import { LojaRoupas } from "./LojaRoupas";
import { localPonto, nomeCondado, tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { urlFoto } from "@/lib/site";
import { IconeCategoria } from "./IconeCategoria";

interface Props {
  ponto: PontoCliente;
  achado: boolean;
  onFechar(): void;
  onAlternarAchado(): void;
  /** Missões que acontecem aqui (já filtradas pelo anti-spoiler) */
  missoes?: Missao[];
  onAbrirMissao?(id: string): void;
  favorito?: boolean;
  onAlternarFavorito?(): void;
}

export function linkMapsReal(p: { realNome: string | null; realEndereco: string | null }) {
  const q = [p.realNome, p.realEndereco].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function CartaoPonto({ ponto: p, achado, onFechar, onAlternarAchado, missoes = [], onAbrirMissao, favorito = false, onAlternarFavorito }: Props) {
  const cat = CATEGORIA_POR_ID[p.categoria];
  const [copiado, setCopiado] = useState(false);
  const raro = useFichaRaro(p.id);
  const [ampliada, setAmpliada] = useState<{ src: string; tipo: string } | null>(null);
  const fotos = [
    p.fotoJogo && { tipo: "No jogo", src: urlFoto(`${p.id.replace(/^gtadb-/, "")},ig`) },
    p.fotoReal && { tipo: "Na vida real", src: urlFoto(`${p.id.replace(/^gtadb-/, "")},rl`) },
    ...Array.from({ length: raro?.fotos ?? 0 }, (_, i) => ({ tipo: `Foto ${i + 1}`, src: urlFotoRaro(p.id, i + 1) })),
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
    <article className="cartao" aria-label={tituloPonto(p)}>
      <button className="icone-btn cartao-fechar" onClick={onFechar} aria-label="Fechar">
        <X size={20} />
      </button>

      <div className="cartao-cat">
        <IconeCategoria id={p.categoria} tamanho={14} />
        <span className="rotulo-placa">{cat.singular}</span>
      </div>
      <h2>{tituloPonto(p)}</h2>
      <p className="cartao-local rotulo-placa">
        {[localPonto(p), nomeCondado(p.condado)].filter(Boolean).join(" · ")}
      </p>

      {(p.interior || p.demolido || p.fechado || p.naoConfirmado) && (
        <ul className="selos">
          {p.interior && <li className="selo-bom">Dá para entrar</li>}
          {p.naoConfirmado && <li>Identificação não confirmada</li>}
          {p.demolido && <li>Demolido na vida real</li>}
          {p.fechado && <li>Fechado na vida real</li>}
        </ul>
      )}

      {cat.oQueFazer && (
        <div className="o-que-fazer-bloco">
          <span className="rotulo-placa">O que fazer aqui</span>
          <p>{cat.oQueFazer}</p>
          {cat.fonteOQueFazer && (
            <a href={cat.fonteOQueFazer.url} target="_blank" rel="noopener noreferrer" className="fonte-link">
              Fonte: {cat.fonteOQueFazer.titulo}
              {cat.fonteOQueFazer.url.includes("fandom.com") ? " (CC BY-SA)" : ""}
            </a>
          )}
        </div>
      )}

      {(p.categoria === "armas" || p.categoria === "penhores") && <LojaArmas id={p.id} nomePonto={p.nome} />}
      {(p.categoria === "roupas" || p.categoria === "barbearias" || p.categoria === "tatuagem") && (
        <LojaRoupas id={p.id} nomePonto={p.nome} />
      )}

      {raro && (
        <div className="cartao-real ficha-raro">
          <span className="rotulo-placa">Onde encontrar</span>
          {raro.onde && <span className="onde-raro">{raro.onde}</span>}
          {raro.ficha.length > 0 && (
            <dl className="ficha-campos">
              {raro.ficha.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <a href={raro.link} target="_blank" rel="noopener noreferrer">
            Ver no Map Genie <ExternalLink size={12} aria-hidden />
          </a>
        </div>
      )}

      {missoes.length > 0 && (
        <div className="o-que-fazer-bloco">
          <span className="rotulo-placa">Missões aqui</span>
          <ul className="missoes-aqui">
            {missoes.map((m) => (
              <li key={m.id}>
                <button onClick={() => onAbrirMissao?.(m.id)}>{m.titulo}</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fotos.length > 0 && (
        <div className="cartao-fotos">
          {fotos.map((f) => (
            <figure key={f.tipo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <button className="foto-btn" onClick={() => setAmpliada(f)} aria-label={`Ampliar foto: ${f.tipo.toLowerCase()}`}>
                <img src={f.src} alt={`${tituloPonto(p)}: ${f.tipo.toLowerCase()}`} loading="lazy" />
              </button>
              <figcaption>{f.tipo}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {ampliada && (
        <div className="foto-ampliada" role="dialog" aria-label={`Foto ${ampliada.tipo.toLowerCase()}`} onClick={() => setAmpliada(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ampliada.src} alt={`${tituloPonto(p)}: ${ampliada.tipo.toLowerCase()}`} />
          <span className="rotulo-placa">{ampliada.tipo} · toque para fechar</span>
        </div>
      )}

      {(p.realNome || p.realEndereco) && (
        <div className="cartao-real">
          <span className="rotulo-placa" title="Prédio ou lugar da Flórida que serviu de modelo para este local do jogo, identificado pela comunidade de mapeamento">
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
        <button className={`btn btn-principal btn-achado ${achado ? "feito" : ""}`} onClick={onAlternarAchado} aria-pressed={achado}>
          <Check size={18} aria-hidden />
          {achado ? "Achado!" : "Marcar como achado"}
        </button>
        {onAlternarFavorito && (
          <button
            className={`icone-btn btn-favorito ${favorito ? "ligado" : ""}`}
            onClick={onAlternarFavorito}
            aria-pressed={favorito}
            aria-label={favorito ? "Remover dos favoritos" : "Favoritar"}
          >
            <Star size={18} fill={favorito ? "currentColor" : "none"} />
          </button>
        )}
        <button className="icone-btn" onClick={compartilhar} aria-label="Compartilhar">
          <Share2 size={18} />
        </button>
      </div>
      {copiado && <p className="dica">Link copiado!</p>}
      {p.categoria === "armas" && (
        <p>
          <Link href="/arsenal" className="chip chip-mini">
            Monte seu arsenal (beta)
          </Link>
        </p>
      )}
      <p className="cartao-rodape">
        {p.temPagina && (
          <>
            <Link href={`/local/${p.slug}`}>Página do local</Link> ·{" "}
          </>
        )}
        {p.id.startsWith("rv-") ? (
          <>
            Fonte:{" "}
            <a href="https://mapgenie.io/grand-theft-auto-6/maps/leonida" target="_blank" rel="noopener noreferrer">
              Map Genie
            </a>{" "}
            (mapgenie.io), traduzido e usado com autorização. Mapa base: gtadb.org (CC BY 4.0)
          </>
        ) : p.id.startsWith("gf-") ? (
          <>
            Fonte:{" "}
            <a href="https://gtafits.com/pt-br/items" target="_blank" rel="noopener noreferrer">
              GTAFits
            </a>{" "}
            (gtafits.com), usado com autorização. Mapa base: gtadb.org (CC BY 4.0)
          </>
        ) : (
          <>
            Fonte: <a href="https://map.gtadb.org" target="_blank" rel="noopener noreferrer">gtadb.org</a> (CC BY 4.0)
          </>
        )}
      </p>
    </article>
  );
}
