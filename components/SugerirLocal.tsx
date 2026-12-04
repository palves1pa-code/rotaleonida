"use client";
import { useState } from "react";
import { Send, X } from "lucide-react";
import { useT } from "@/lib/idioma";
import { GRUPOS } from "@/lib/categorias";
import { token } from "@/lib/nuvem";
import { evento } from "@/lib/eventos";

export type PedidoSugestao =
  | { tipo: "novo"; lngLat: [number, number] }
  | { tipo: "erro"; pontoId: string; nomePonto: string; lngLat: [number, number] };

/** Formulário "Sugerir local" / "Algo errado aqui?": vai para a fila de moderação do /admin */
export function SugerirLocal({ pedido, onFechar }: { pedido: PedidoSugestao; onFechar(): void }) {
  const t = useT();
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descricao, setDescricao] = useState("");
  const [site, setSite] = useState("");
  const [estado, setEstado] = useState<"editando" | "enviando" | "ok" | "erro" | "muitas">("editando");
  const novo = pedido.tipo === "novo";

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    try {
      const tk = await token().catch(() => null);
      const r = await fetch("/api/sugestoes", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(tk ? { Authorization: `Bearer ${tk}` } : {}) },
        body: JSON.stringify({
          tipo: pedido.tipo,
          nome: novo ? nome : pedido.nomePonto,
          categoria: novo ? categoria || null : null,
          descricao,
          pontoId: novo ? null : pedido.pontoId,
          lng: pedido.lngLat[0],
          lat: pedido.lngLat[1],
          site,
        }),
      });
      if (r.status === 429) return setEstado("muitas");
      if (!r.ok) throw new Error(String(r.status));
      evento(novo ? "sugestao_local" : "sugestao_erro");
      setEstado("ok");
    } catch {
      setEstado("erro");
    }
  }

  return (
    <div className="boas-vindas sugestao" role="dialog" aria-modal="true" aria-labelledby="sugestao-titulo" onClick={onFechar}>
      <div className="boas-vindas-caixa sugestao-caixa" onClick={(e) => e.stopPropagation()}>
        <button className="icone-btn sugestao-fechar" onClick={onFechar} aria-label={t("Fechar")}>
          <X size={18} />
        </button>
        {estado === "ok" ? (
          <div className="sugestao-ok">
            <h2 id="sugestao-titulo">{t("Valeu!")}</h2>
            <p>{t("Recebemos sua sugestão. Ela passa por uma revisão antes de aparecer no mapa.")}</p>
            <button className="btn btn-principal" onClick={onFechar}>{t("Fechar")}</button>
          </div>
        ) : (
          <form onSubmit={enviar}>
            <h2 id="sugestao-titulo">{novo ? t("Sugerir local") : t("Algo errado aqui?")}</h2>
            <p className="dica">
              {novo
                ? t("Conte o que tem neste ponto do mapa. Toda sugestão é revisada antes de entrar.")
                : t("Conte o que está errado em “{nome}”: posição, nome, informação. A gente revisa e corrige.", { nome: pedido.nomePonto })}
            </p>
            {novo && (
              <>
                <label>
                  {t("Nome do local")}
                  <input required maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} placeholder={t("Ex.: Cofre no fundo da loja")} />
                </label>
                <label>
                  {t("Categoria")}
                  <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                    <option value="">{t("Não sei / outra")}</option>
                    {GRUPOS.map((g) => (
                      <optgroup key={g.id} label={t(g.nome)}>
                        {g.categorias.map((c) => (
                          <option key={c.id} value={c.id}>{t(c.nome)}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
              </>
            )}
            <label>
              {novo ? t("Detalhes (o que é, como chegar)") : t("O que está errado?")}
              <textarea required minLength={3} maxLength={1000} rows={4} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </label>
            {/* campo escondido contra robôs */}
            <input className="sugestao-isca" tabIndex={-1} autoComplete="off" value={site} onChange={(e) => setSite(e.target.value)} aria-hidden />
            {estado === "erro" && <p className="erro">{t("Não deu para enviar agora. Tente de novo em instantes.")}</p>}
            {estado === "muitas" && <p className="erro">{t("Muitas sugestões seguidas. Tente de novo mais tarde.")}</p>}
            <button className="btn btn-principal" disabled={estado === "enviando"}>
              <Send size={18} aria-hidden /> {estado === "enviando" ? t("Enviando…") : t("Enviar sugestão")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
