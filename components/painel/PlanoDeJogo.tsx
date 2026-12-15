"use client";
// "Teu plano de jogo": o que fazer, o que comprar e o que não perder no capítulo em que o jogador está.
// Só dados com fonte: valores do Map Genie (uso autorizado), armas do GTABase/GTATracker, perdíveis com fonte por item.
// Sem o Passe: o 1º item de cada lista aparece; o resto fica borrado, com o convite para liberar ou testar 24 horas.
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Crown, DollarSign, Lock, ShoppingCart, Sparkles, Timer } from "lucide-react";
import { carregarFichas, type FichaRaro } from "@/lib/raros";
import { capituloPeloProgresso, TERMINEI, type DadosMissoes } from "@/lib/missoes-cliente";
import { passe, useBloqueado, useTesteAte } from "@/lib/passe";
import { testarPasse } from "@/lib/nuvem";
import { precoPasse, precoUsd } from "@/lib/passe-preco";
import { useRegiaoPasse } from "@/lib/passe-regiao";
import { tituloPonto, type PontoCliente } from "@/lib/pontos-cliente";
import { formatarNumero } from "@/lib/texto";
import { useIdioma, useT } from "@/lib/idioma";
import { evento } from "@/lib/eventos";
import { BotaoMeta } from "./MetaDoDia";

type ArmaPlano = { id: string; nome: string; tipo: string; tipoNome: string; preco: number; soma: number; foto: string | null };
let cacheArmas: Promise<ArmaPlano[]> | null = null;
const carregarArmas = () =>
  (cacheArmas ??= fetch("/plano.json")
    .then((r) => (r.ok ? r.json() : { armas: [] }))
    .then((d: { armas: ArmaPlano[] }) => d.armas)
    .catch(() => []));

const CARROS = new Set(["veiculos-raros", "veiculos-randy", "veiculos-moses"]);
const campo = (f: FichaRaro | undefined, k: string) => f?.ficha.find(([n]) => n === k)?.[1];
/** "$500 a $2.000" → 2000 (o maior número do texto) */
const maior = (v?: string) => (v ? Math.max(0, ...(v.match(/[\d.,]+/g) ?? []).map((n) => Number(n.replace(/[.,]/g, "")) || 0)) : 0);
const ORCAMENTOS = [1000, 5000, 20000, 100000];
const CHAVE_CAP = "rotaleonida:plano-capitulo";

interface Props {
  pontos: PontoCliente[];
  achados: ReadonlySet<string>;
  dados: DadosMissoes | null;
  onSelecionar(id: string): void;
}

type Linha = { chave: string; titulo: string; valor?: string; sub?: string; id?: string };

export function PlanoDeJogo({ pontos, achados, dados, onSelecionar }: Props) {
  const t = useT();
  const idioma = useIdioma();
  const bloqueado = useBloqueado();
  // Capítulo do plano: escolhido aqui (fica salvo no aparelho) ou deduzido das missões marcadas
  const [escolhido, setEscolhido] = useState<number | null>(null);
  useEffect(() => {
    try {
      const v = localStorage.getItem(CHAVE_CAP);
      if (v !== null) setEscolhido(Number(v));
    } catch {}
  }, []);
  const capitulo = escolhido ?? (dados ? Math.max(1, capituloPeloProgresso(dados.principais, achados)) : 1);
  const escolher = (n: number) => {
    setEscolhido(n);
    try {
      localStorage.setItem(CHAVE_CAP, String(n));
    } catch {}
  };
  const [aberto, setAberto] = useState(false);
  const [fichas, setFichas] = useState<Record<string, FichaRaro> | null>(null);
  const [armas, setArmas] = useState<ArmaPlano[] | null>(null);
  const [orcamento, setOrcamento] = useState(5000);
  useEffect(() => {
    if (!aberto) return;
    if (!fichas) carregarFichas().then(setFichas);
    if (!armas) carregarArmas().then(setArmas);
  }, [aberto, fichas, armas]);
  const dol = (n: number) => `$${formatarNumero(n)}`;

  // ---- 1. Dinheiro agora ----
  const dinheiro = useMemo(() => {
    if (!fichas) return null;
    const top = (cats: Set<string> | string, k: string, n: number) =>
      pontos
        .filter((p) => (typeof cats === "string" ? p.categoria === cats : cats.has(p.categoria)) && !achados.has(p.id))
        .map((p) => ({ p, v: maior(campo(fichas[p.id], k)) }))
        .filter((x) => x.v > 0)
        .sort((a, b) => b.v - a.v)
        .slice(0, n);
    const lojas = top("lojas-assalto", "Valor do roubo", 3).map(({ p }) => ({
      chave: p.id,
      id: p.id,
      titulo: tituloPonto(p, idioma),
      valor: campo(fichas[p.id], "Valor do roubo") ?? "",
      sub: t("assalto à loja"),
    }));
    const carros = top(CARROS, "Valor de venda", 3).map(({ p, v }) => ({ chave: p.id, id: p.id, titulo: tituloPonto(p, idioma), valor: dol(v), sub: t("carro para vender") }));
    const drones = top("drones", "Prêmio", 2).map(({ p, v }) => ({ chave: p.id, id: p.id, titulo: tituloPonto(p, idioma), valor: dol(v), sub: t("corrida de drone") }));
    // intercala para o 1º item (o que aparece grátis) ser o de maior valor de cada tipo
    const out: Linha[] = [];
    for (let i = 0; i < 3; i++) for (const l of [carros, lojas, drones]) if (l[i]) out.push(l[i]);
    return out;
  }, [fichas, pontos, achados, idioma, t]);

  // ---- 2. O que comprar com o dinheiro que tem ----
  const compras = useMemo(() => {
    if (!armas || !fichas) return null;
    const porTipo = new Map<string, ArmaPlano>();
    for (const a of armas.filter((a) => a.preco <= orcamento)) {
      const atual = porTipo.get(a.tipo);
      if (!atual || a.soma > atual.soma || (a.soma === atual.soma && a.preco < atual.preco)) porTipo.set(a.tipo, a);
    }
    const linhasArmas: Linha[] = [...porTipo.values()]
      .sort((a, b) => b.soma - a.soma)
      .map((a) => ({ chave: a.id, titulo: a.nome, valor: dol(a.preco), sub: `${t(a.tipoNome)} · ${t("nota {n}/40", { n: formatarNumero(a.soma) })}` }));
    const garagens: Linha[] = pontos
      .filter((p) => p.categoria === "garagens")
      .map((p) => ({ p, v: maior(campo(fichas[p.id], "Preço")) }))
      .filter((x) => x.v > 0 && x.v <= orcamento)
      .sort((a, b) => b.v - a.v)
      .slice(0, 2)
      .map(({ p, v }) => ({ chave: p.id, id: p.id, titulo: tituloPonto(p, idioma), valor: dol(v), sub: t("garagem") }));
    return [...linhasArmas, ...garagens];
  }, [armas, fichas, orcamento, pontos, idioma, t]);

  // ---- 3. Não perca nada (capítulo atual) ----
  const perdiveis = useMemo(() => {
    if (!dados || capitulo === TERMINEI) return null;
    const out: Linha[] = [];
    for (const m of dados.principais)
      if (m.capitulo === capitulo && !achados.has(m.id))
        for (const p of m.perdiveis ?? []) out.push({ chave: `${m.id}:${p.texto}`, titulo: t(p.texto), sub: t("na missão {m}", { m: t(m.titulo) }) });
    for (const m of dados.secundarias)
      if (m.capitulo === capitulo && m.perdivel && !achados.has(m.id))
        out.push({ chave: m.id, titulo: t(m.titulo), sub: t("missão opcional que some se não for feita a tempo") });
    const cap = dados.capitulos.find((c) => c.numero === capitulo);
    const fim = cap?.pontoSemRetorno ? dados.principais.find((m) => m.id === cap.pontoSemRetorno) : null;
    for (const p of cap?.perdiveis ?? [])
      out.push({ chave: `cap:${p.texto}`, titulo: t(p.texto), sub: fim ? t("antes de {m}", { m: t(fim.titulo) }) : t("antes do fim do capítulo") });
    return out;
  }, [dados, capitulo, achados, t]);

  const capitulos = dados?.capitulos ?? [];
  const nomeCap = capitulos.find((c) => c.numero === capitulo)?.titulo;

  return (
    <details
      id="plano-jogo"
      className="rotas-prontas atalho plano-jogo"
      onToggle={(e) => {
        const ab = (e.target as HTMLDetailsElement).open;
        setAberto(ab);
        if (ab) evento("plano_aberto", { bloqueado });
      }}
    >
      <summary className="rl-feature">
        <span className="rl-feature__icon">
          <Sparkles size={22} strokeWidth={2.4} aria-hidden />
        </span>
        <span className="rl-feature__txt">
          <span className="rl-feature__title">{t("Teu plano de jogo")}</span>
          <span className="rl-feature__sub">{t("O que fazer, o que comprar e o que não perder no teu capítulo")}</span>
        </span>
        <span className="rl-feature__palm menu-palm" aria-hidden />
      </summary>

      <label className="plano-capitulo">
        {t("Estou no")}{" "}
        <select value={capitulo} onChange={(e) => escolher(Number(e.target.value))}>
          {capitulos.map((c) => (
            <option key={c.numero} value={c.numero}>
              {t(c.titulo)}
            </option>
          ))}
          <option value={TERMINEI}>{t("Terminei a história")}</option>
        </select>
      </label>

      <Bloco
        Icone={DollarSign}
        titulo={t("Dinheiro agora")}
        texto={t("O que mais rende e você ainda não fez: carros para vender, lojas para assaltar e corridas de drone.")}
        linhas={dinheiro}
        bloqueado={bloqueado}
        onSelecionar={onSelecionar}
      />

      <Bloco
        Icone={ShoppingCart}
        titulo={t("O que comprar com o que você tem")}
        texto={t("A melhor arma de cada tipo que cabe no bolso (pela soma dos atributos do jogo) e as garagens à venda.")}
        linhas={compras}
        bloqueado={bloqueado}
        onSelecionar={onSelecionar}
      >
        <div className="filtros plano-orcamento" role="group" aria-label={t("Quanto você tem")}>
          <span>{t("Tenho até")}</span>
          {ORCAMENTOS.map((v) => (
            <button key={v} className="chip chip-mini" aria-pressed={orcamento === v} onClick={() => setOrcamento(v)}>
              {dol(v)}
            </button>
          ))}
        </div>
      </Bloco>

      <Bloco
        Icone={AlertTriangle}
        titulo={nomeCap ? t("Não perca nada: {c}", { c: t(nomeCap) }) : t("Não perca nada")}
        texto={t("Coisas que somem de vez se você avançar sem pegar. Cada uma tem fonte na aba História.")}
        linhas={perdiveis}
        vazio={capitulo === TERMINEI ? t("Você terminou a história: o que ficou para trás já não volta, mas o resto do mapa continua valendo.") : t("Nada a perder neste capítulo, ou você já fez tudo. Pode seguir tranquilo.")}
        bloqueado={bloqueado}
        onSelecionar={onSelecionar}
      />

      {bloqueado && <ConvitePlano />}
    </details>
  );
}

function Bloco({
  Icone,
  titulo,
  texto,
  linhas,
  bloqueado,
  vazio,
  onSelecionar,
  children,
}: {
  Icone: typeof DollarSign;
  titulo: string;
  texto: string;
  linhas: Linha[] | null;
  bloqueado: boolean;
  vazio?: string;
  onSelecionar(id: string): void;
  children?: React.ReactNode;
}) {
  const t = useT();
  const abertas = bloqueado ? 1 : Infinity;
  return (
    <section className="plano-bloco">
      <h4>
        <Icone size={16} aria-hidden /> {titulo}
      </h4>
      <p className="dica">{texto}</p>
      {children}
      {!linhas ? (
        <p className="dica">{t("Carregando…")}</p>
      ) : !linhas.length ? (
        <p className="dica">{vazio ?? t("Nada por aqui com esse filtro.")}</p>
      ) : (
        <ol className="plano-lista">
          {linhas.map((l, i) =>
            i < abertas ? (
              <li key={l.chave}>
                <ItemPlano l={l} onSelecionar={onSelecionar} />
              </li>
            ) : (
              <li key={l.chave} className="plano-borrado" aria-hidden>
                <ItemPlano l={l} />
              </li>
            ),
          )}
          {bloqueado && linhas.length > 1 && (
            <li className="plano-trava">
              <button className="chip" onClick={() => passe.abrir("plano")}>
                <Lock size={14} aria-hidden /> {t("Ver os outros {n} no Passe", { n: linhas.length - 1 })}
              </button>
            </li>
          )}
        </ol>
      )}
    </section>
  );
}

function ItemPlano({ l, onSelecionar }: { l: Linha; onSelecionar?(id: string): void }) {
  const corpo = (
    <>
      <span className="plano-item__txt">
        <b>{l.titulo}</b>
        {l.sub && <small>{l.sub}</small>}
      </span>
      {l.valor && <span className="plano-item__valor">{l.valor}</span>}
    </>
  );
  return l.id && onSelecionar ? (
    <span className="plano-item__linha">
      <button className="plano-item" onClick={() => onSelecionar(l.id!)}>
        {corpo}
      </button>
      <BotaoMeta ponto={l.id} texto={l.titulo} mini />
    </span>
  ) : (
    <div className="plano-item">{corpo}</div>
  );
}

/** Convite no fim do plano: testar 24 horas (uma vez por conta) ou liberar */
export function ConvitePlano() {
  const t = useT();
  const testeAte = useTesteAte();
  const regiao = useRegiaoPasse();
  const [aviso, setAviso] = useState<string | null>(null);
  const preco = regiao.regiao === "int" ? `US$ ${precoUsd().toFixed(2)}` : `R$ ${precoPasse().toFixed(2).replace(".", ",")}`;
  const testar = async () => {
    const r = await testarPasse();
    if (r === "usado") setAviso(t("Esta conta já aproveitou o Passe grátis. Libere o Passe para continuar."));
    if (r === "erro") setAviso(t("Não deu para começar o teste agora. Tente de novo em instantes."));
  };
  return (
    <div className="plano-convite">
      <p>
        <b>{t("Tudo isso, para o teu capítulo, por {p} uma vez só.", { p: preco })}</b>
      </p>
      <button className="btn btn-principal" onClick={() => passe.abrir("plano")}>
        <Crown size={18} aria-hidden /> {t("Liberar o plano completo")}
      </button>
      {!testeAte && (
        <button className="btn plano-testar" onClick={testar}>
          <Timer size={18} aria-hidden /> {t("Testar grátis por 24 horas")}
        </button>
      )}
      {aviso && (
        <p className="passe-nota passe-nota--aviso" role="alert">
          {aviso}
        </p>
      )}
    </div>
  );
}
