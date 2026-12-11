"use client";
// "Melhores carros para vender": ordena e filtra os veículos raros (fichas do Map Genie, uso autorizado).
import { Fragment, useEffect, useMemo, useState } from "react";
import { Car, Check, Lock, Route } from "lucide-react";
import { passe, useBloqueado } from "@/lib/passe";
import { carregarFichas, urlFotoRaro, type FichaRaro } from "@/lib/raros";
import { tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { formatarNumero } from "@/lib/texto";
import { useIdioma, useT } from "@/lib/idioma";

const CATS = new Set(["veiculos-raros", "veiculos-randy", "veiculos-moses"]);
type Ordem = "venda" | "registro" | "nome";
const dinheiro = (v?: string) => (v ? Number(v.replace(/[^\d]/g, "")) || null : null);
const campo = (f: FichaRaro | undefined, k: string) => f?.ficha.find(([n]) => n === k)?.[1];

interface Props {
  pontos: PontoCliente[];
  achados: ReadonlySet<string>;
  onSelecionar(id: string): void;
  onRota(titulo: string, lista: PontoCliente[]): void;
}

export function MelhoresCarros({ pontos, achados, onSelecionar, onRota }: Props) {
  const t = useT();
  const idioma = useIdioma();
  // Sem o Passe: o 1º da lista aparece, os outros ficam borrados
  const bloqueado = useBloqueado();
  const [aberto, setAberto] = useState(false);
  const [fichas, setFichas] = useState<Record<string, FichaRaro> | null>(null);
  const [ordem, setOrdem] = useState<Ordem>("venda");
  const [filtros, setFiltros] = useState<string[]>(["faltam"]);
  useEffect(() => {
    if (aberto && !fichas) carregarFichas().then(setFichas);
  }, [aberto, fichas]);

  const tem = (f: string) => filtros.includes(f);
  const carros = useMemo(() => {
    if (!fichas) return [];
    return pontos
      .filter((p) => CATS.has(p.categoria))
      .map((p) => {
        const f = fichas[p.id];
        return {
          p,
          venda: dinheiro(campo(f, "Valor de venda")),
          registro: dinheiro(campo(f, "Custo de registro")),
          acesso: campo(f, "Acesso"),
          alarme: campo(f, "Alarme"),
          rastreador: campo(f, "Rastreador"),
          foto: f?.fotos ? urlFotoRaro(p.id) : null,
        };
      })
      .filter(
        (c) =>
          (!filtros.includes("faltam") || !achados.has(c.p.id)) &&
          (!filtros.includes("rastreador") || c.rastreador === "Nenhum") &&
          (!filtros.includes("alarme") || c.alarme !== "Com alarme") &&
          (!filtros.includes("destrancado") || c.acesso === "Destrancado"),
      )
      .sort((a, b) =>
        ordem === "venda"
          ? (b.venda ?? -1) - (a.venda ?? -1)
          : ordem === "registro"
            ? (a.registro ?? Infinity) - (b.registro ?? Infinity)
            : (a.p.nome ?? "").localeCompare(b.p.nome ?? ""),
      );
  }, [fichas, pontos, achados, filtros, ordem]);

  const alternar = (f: string) => setFiltros((s) => (s.includes(f) ? s.filter((x) => x !== f) : [...s, f]));
  const top = carros.filter((c) => c.venda !== null && !achados.has(c.p.id)).slice(0, 10);

  return (
    <details className="rotas-prontas atalho melhores-carros" onToggle={(e) => setAberto((e.target as HTMLDetailsElement).open)}>
      <summary className="rl-feature">
        <span className="rl-feature__icon">
          <Car size={22} strokeWidth={2.4} aria-hidden />
        </span>
        <span className="rl-feature__txt">
          <span className="rl-feature__title">{t("Carros para vender")}</span>
          <span className="rl-feature__sub">{t("Onde achar os que valem mais")}</span>
        </span>
        <span className="rl-feature__palm menu-palm" aria-hidden />
      </summary>
      {!fichas ? (
        <p className="dica">{t("Carregando…")}</p>
      ) : (
        <>
          <div className="filtros">
            {(
              [
                ["venda", "Maior valor"],
                ["registro", "Registro mais barato"],
                ["nome", "A–Z"],
              ] as [Ordem, string][]
            ).map(([id, nome]) => (
              <button key={id} className="chip chip-mini" aria-pressed={ordem === id} onClick={() => setOrdem(id)}>
                {t(nome)}
              </button>
            ))}
          </div>
          <div className="filtros">
            {[
              ["faltam", "Só os que faltam"],
              ["rastreador", "Sem rastreador"],
              ["alarme", "Sem alarme"],
              ["destrancado", "Destrancado"],
            ].map(([id, nome]) => (
              <button key={id} className="chip chip-mini" aria-pressed={tem(id)} onClick={() => alternar(id)}>
                {t(nome)}
              </button>
            ))}
          </div>
          {top.length >= 2 && (
            <button
              className="btn btn-principal btn-rota"
              onClick={() => onRota(t("Carros mais valiosos que faltam"), top.map((c) => c.p))}
            >
              <Route size={18} aria-hidden /> {t("Rota pelos {n} mais valiosos", { n: top.length })}
            </button>
          )}
          <p className="dica">
            {t("{n} veículos. Valores e ficha: Map Genie (mapgenie.io), usado com autorização.", { n: formatarNumero(carros.length) })}
          </p>
          <ul className="lista-carros">
            {carros.slice(0, bloqueado ? 8 : 60).map((c, i) => (
              <Fragment key={c.p.id}>
              {bloqueado && i === 1 && (
                <li className="plano-trava">
                  <button className="chip" onClick={() => passe.abrir("ranking")}>
                    <Lock size={14} aria-hidden /> {t("Ver o ranking completo ({n}) no Passe", { n: formatarNumero(carros.length) })}
                  </button>
                </li>
              )}
              <li className={bloqueado && i > 0 ? "plano-borrado" : undefined} aria-hidden={bloqueado && i > 0 ? true : undefined}>
                <button onClick={() => (bloqueado && i > 0 ? passe.abrir("ranking") : onSelecionar(c.p.id))} tabIndex={bloqueado && i > 0 ? -1 : undefined} className={achados.has(c.p.id) ? "achado" : ""}>
                  {c.foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="carro-foto" src={c.foto} alt="" loading="lazy" width={72} height={41} />
                  ) : (
                    <span className="carro-foto" aria-hidden />
                  )}
                  <span className="carro-nome">
                    <b>
                      {tituloPonto(c.p, idioma)} {achados.has(c.p.id) && <Check size={14} aria-label={t("achado")} />}
                    </b>
                    <small>
                      {[
                        c.acesso ? t(c.acesso) : null,
                        c.alarme === "Com alarme" ? t("com alarme") : null,
                        c.rastreador && c.rastreador !== "Nenhum" ? t("rastreador {tipo}", { tipo: t(c.rastreador).toLowerCase() }) : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </span>
                  <span className="carro-valores">
                    <b>{c.venda !== null ? `$${formatarNumero(c.venda)}` : "—"}</b>
                    <small>{c.registro !== null ? t("registro ${valor}", { valor: formatarNumero(c.registro) }) : ""}</small>
                  </span>
                </button>
              </li>
              </Fragment>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
