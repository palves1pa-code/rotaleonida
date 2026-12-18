"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Download, Share2 } from "lucide-react";
import { CATEGORIA_POR_ID } from "@/lib/categorias";
import { decodificar, nomeCondado, type PontoCliente } from "@/lib/pontos-cliente";
import type { DadosMissoes } from "@/lib/missoes-cliente";
import { useAchados } from "@/lib/progresso";
import { useQuando } from "@/lib/progresso/quando";
import { calcularRetro, nomeCapitulo, paramsCartao } from "@/lib/retrospectiva";
import { urlDados } from "@/lib/versao";
import { evento } from "@/lib/eventos";

export function Retrospectiva() {
  const achados = useAchados();
  const quando = useQuando();
  const [pontos, setPontos] = useState<PontoCliente[] | null>(null);
  const [missoes, setMissoes] = useState<DadosMissoes | null>(null);
  const [apelido, setApelido] = useState("");
  const [gerando, setGerando] = useState(false);

  useEffect(() => {
    fetch(urlDados("pontos.min.json")).then((r) => r.json()).then((j) => setPontos(decodificar(j))).catch(() => setPontos([]));
    fetch(urlDados("missoes.json")).then((r) => r.json()).then(setMissoes).catch(() => setMissoes(null));
  }, []);

  const r = useMemo(() => (pontos ? calcularRetro(pontos, missoes, achados, quando) : null), [pontos, missoes, achados, quando]);
  if (!r) return <p className="dica">Calculando o seu ano em Leonida…</p>;

  const src = `/retrospectiva/cartao?${paramsCartao(r, apelido)}`;
  const vazio = r.itens === 0 && r.missoes === 0;

  const compartilhar = async () => {
    setGerando(true);
    evento("retro_compartilhar", { itens: r.itens });
    try {
      const blob = await (await fetch(src)).blob();
      const arquivo = new File([blob], "retrospectiva-leonida-2026.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], text: "Meu ano em Leonida: rotaleonida.com/retrospectiva" }).catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = arquivo.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
    } finally {
      setGerando(false);
    }
  };

  if (vazio)
    return (
      <div className="retro-vazio">
        <p>
          Ainda não tem nada marcado neste aparelho. Marque no <Link prefetch={false} href="/">mapa</Link> o que você já achou e as missões
          que já fez na aba História: a retrospectiva se monta sozinha.
        </p>
        <p className="dica">Se você marcou em outro aparelho, entre com a mesma conta para trazer o progresso.</p>
      </div>
    );

  return (
    <div className="retro">
      <ul className="retro__numeros">
        <li>
          <strong>{r.itens.toLocaleString("pt-BR")}</strong> achados marcados no mapa
        </li>
        <li>
          <strong>{nomeCapitulo(r.capitulo)}</strong> · {r.missoes} de {r.totalMissoes} missões principais
        </li>
        {r.categoriaTop && (
          <li>
            <strong>{CATEGORIA_POR_ID[r.categoriaTop]?.nome}</strong>: sua coleção favorita ({r.categoriaTopN})
          </li>
        )}
        {r.condadoTop && (
          <li>
            <strong>{nomeCondado(r.condadoTop)}</strong>: onde você mais explorou
          </li>
        )}
        {r.dias > 0 && (
          <li>
            <strong>
              {r.dias} {r.dias === 1 ? "dia" : "dias"}
            </strong>{" "}
            de caça · recorde de {r.diaRecorde} num dia só
          </li>
        )}
      </ul>
      <label className="retro__apelido">
        Seu nome ou apelido no cartão (opcional)
        <input value={apelido} maxLength={24} onChange={(e) => setApelido(e.target.value)} placeholder="Ex.: Lucia do Grassrivers" />
      </label>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="retro__cartao" src={src} alt="Cartão da sua retrospectiva" width={540} height={675} />
      <button className="btn btn-principal" onClick={compartilhar} disabled={gerando}>
        {typeof navigator !== "undefined" && "share" in navigator ? <Share2 size={18} aria-hidden /> : <Download size={18} aria-hidden />}
        {gerando ? "Gerando…" : "Compartilhar o cartão"}
      </button>
      <p className="dica">
        A conta é feita aqui no seu aparelho. Só vai para a imagem o que aparece nela; o apelido é opcional. Os dias contam a
        partir de quando passamos a guardar a data de cada achado.
      </p>
    </div>
  );
}
