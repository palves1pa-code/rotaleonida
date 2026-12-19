"use client";

import { Fragment, useEffect, useState } from "react";
import {
  AJUSTES, ESQUEMAS, MACETES, MODOS, MUDOU_GTA5, NOME_BOTAO, ROTULOS, SECOES,
  type Botao, type Nota, type Plataforma,
} from "@/lib/controles";

const CHAVE = "rotaleonida:controle-plataforma";

/** Troca [X], [L2]… pelo botão do console escolhido */
function Cmd({ texto, p }: { texto: string; p: Plataforma }) {
  const partes = texto.split(/(\[[^\]]+\])/g);
  return (
    <>
      {partes.map((parte, i) => {
        const m = parte.match(/^\[([^\]]+)\]$/);
        if (!m) return <Fragment key={i}>{parte}</Fragment>;
        const id = m[1];
        const rotulo = ROTULOS[p][id] ?? id;
        const face = ["X", "O", "Q", "T"].includes(id);
        return (
          <kbd key={i} className={`ctl-tecla${face ? ` ctl-tecla--face ctl-face-${p}-${id}` : ""}`}>
            {rotulo}
          </kbd>
        );
      })}
    </>
  );
}

function Selo({ nota }: { nota?: Nota }) {
  if (!nota) return null;
  return nota === "relato" ? (
    <span className="ctl-selo" title="Só uma fonte relata">relato</span>
  ) : (
    <span className="ctl-selo ctl-selo--confirmar" title="Ainda sem confirmação em guia">a confirmar</span>
  );
}

// Posições no desenho (viewBox 600 × 400). O Xbox tem analógico esquerdo em cima e direcional embaixo.
type Pos = { x: number; y: number };
const LAYOUT: Record<Plataforma, { ae: Pos; ad: Pos; dpad: Pos; face: Pos; tp: Pos; opt: Pos }> = {
  ps: { ae: { x: 222, y: 250 }, ad: { x: 378, y: 250 }, dpad: { x: 140, y: 172 }, face: { x: 460, y: 172 }, tp: { x: 300, y: 128 }, opt: { x: 392, y: 112 } },
  xbox: { ae: { x: 140, y: 170 }, ad: { x: 378, y: 250 }, dpad: { x: 222, y: 250 }, face: { x: 460, y: 170 }, tp: { x: 266, y: 172 }, opt: { x: 334, y: 172 } },
};

function Controle({
  p, ativos, sel, escolher,
}: { p: Plataforma; ativos: Set<Botao>; sel: Botao | null; escolher: (b: Botao) => void }) {
  const L = LAYOUT[p];
  const r = ROTULOS[p];
  const cls = (b: Botao) => `ctl-btn${ativos.has(b) ? " ctl-btn--ativo" : ""}${sel === b ? " ctl-btn--sel" : ""}`;
  const props = (b: Botao) => ({
    className: cls(b),
    role: "button",
    tabIndex: ativos.has(b) ? 0 : -1,
    "aria-label": NOME_BOTAO[b].replace(/\[([^\]]+)\]/g, (_, id) => r[id] ?? id),
    "aria-pressed": sel === b,
    onClick: () => escolher(b),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        escolher(b);
      }
    },
  });
  const f = L.face;
  const d = L.dpad;
  const faces: { b: Botao; dx: number; dy: number }[] = [
    { b: "T", dx: 0, dy: -38 }, { b: "O", dx: 38, dy: 0 }, { b: "X", dx: 0, dy: 38 }, { b: "Q", dx: -38, dy: 0 },
  ];
  const setas: { b: Botao; x: number; y: number; w: number; h: number; tx: number; ty: number }[] = [
    { b: "↑", x: d.x - 13, y: d.y - 44, w: 26, h: 34, tx: d.x, ty: d.y - 22 },
    { b: "↓", x: d.x - 13, y: d.y + 10, w: 26, h: 34, tx: d.x, ty: d.y + 32 },
    { b: "←", x: d.x - 44, y: d.y - 13, w: 34, h: 26, tx: d.x - 26, ty: d.y + 5 },
    { b: "→", x: d.x + 10, y: d.y - 13, w: 34, h: 26, tx: d.x + 26, ty: d.y + 5 },
  ];
  return (
    <svg className="ctl-svg" viewBox="0 0 600 400" role="group" aria-label={`Controle de ${p === "ps" ? "PlayStation" : "Xbox"}`}>
      {/* Gatilhos e bumpers (atrás do corpo) */}
      <g {...props("L2")}>
        <rect x="118" y="28" width="100" height="44" rx="16" />
        <text x="168" y="52">{r.L2}</text>
      </g>
      <g {...props("R2")}>
        <rect x="382" y="28" width="100" height="44" rx="16" />
        <text x="432" y="52">{r.R2}</text>
      </g>
      <g {...props("L1")}>
        <rect x="104" y="66" width="128" height="26" rx="10" />
        <text x="168" y="84">{r.L1}</text>
      </g>
      <g {...props("R1")}>
        <rect x="368" y="66" width="128" height="26" rx="10" />
        <text x="432" y="84">{r.R1}</text>
      </g>

      {/* Corpo */}
      <path
        className="ctl-corpo"
        d="M140 95 C190 80 410 80 460 95 C520 112 560 170 580 260 C595 330 575 375 530 378 C495 380 470 350 450 315 C430 285 400 274 360 274 L240 274 C200 274 170 285 150 315 C130 350 105 380 70 378 C25 375 5 330 20 260 C40 170 80 112 140 95 Z"
      />

      {/* Touchpad / View e Options / Menu */}
      {p === "ps" ? (
        <g {...props("TP")}>
          <rect x={L.tp.x - 62} y={L.tp.y - 32} width="124" height="66" rx="14" />
          <text x={L.tp.x} y={L.tp.y + 6} className="ctl-txt-peq">{r.TP}</text>
        </g>
      ) : (
        <g {...props("TP")}>
          <circle cx={L.tp.x} cy={L.tp.y} r="15" />
          <text x={L.tp.x} y={L.tp.y + 32} className="ctl-txt-peq">{r.TP}</text>
        </g>
      )}
      <g {...props("OPT")}>
        {p === "ps" ? (
          <>
            <rect x={L.opt.x - 9} y={L.opt.y - 16} width="18" height="32" rx="9" />
            <text x={L.opt.x + 4} y={L.opt.y + 32} className="ctl-txt-peq">{r.OPT}</text>
          </>
        ) : (
          <>
            <circle cx={L.opt.x} cy={L.opt.y} r="15" />
            <text x={L.opt.x} y={L.opt.y + 32} className="ctl-txt-peq">{r.OPT}</text>
          </>
        )}
      </g>
      {p === "xbox" && <circle className="ctl-deco" cx="300" cy="128" r="18" />}

      {/* Direcional */}
      {setas.map((s) => (
        <g key={s.b} {...props(s.b)}>
          <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="6" />
          <text x={s.tx} y={s.ty} className="ctl-txt-peq">{s.b}</text>
        </g>
      ))}

      {/* Botões de ação */}
      {faces.map((fc) => (
        <g key={fc.b} {...props(fc.b)}>
          <circle cx={f.x + fc.dx} cy={f.y + fc.dy} r="21" />
          <text x={f.x + fc.dx} y={f.y + fc.dy + 7} className={`ctl-txt-face ctl-face-${p}-${fc.b}`}>{r[fc.b]}</text>
        </g>
      ))}

      {/* Analógicos */}
      <g {...props("AE")}>
        <circle cx={L.ae.x} cy={L.ae.y} r="34" />
        <circle className="ctl-topo" cx={L.ae.x} cy={L.ae.y} r="22" />
        <text x={L.ae.x} y={L.ae.y + 6} className="ctl-txt-peq">{r.L3}</text>
      </g>
      <g {...props("AD")}>
        <circle cx={L.ad.x} cy={L.ad.y} r="34" />
        <circle className="ctl-topo" cx={L.ad.x} cy={L.ad.y} r="22" />
        <text x={L.ad.x} y={L.ad.y + 6} className="ctl-txt-peq">{r.R3}</text>
      </g>
    </svg>
  );
}

const ORDEM: Botao[] = ["L2", "L1", "R2", "R1", "AE", "AD", "X", "O", "Q", "T", "↑", "↓", "←", "→", "TP", "OPT"];

export function ControlesApp() {
  const [p, setP] = useState<Plataforma>("ps");
  const [modoId, setModoId] = useState(MODOS[0].id);
  const [sel, setSel] = useState<Botao | null>(null);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo === "ps" || salvo === "xbox") setP(salvo);
    } catch {}
  }, []);
  const trocarPlataforma = (np: Plataforma) => {
    setP(np);
    try {
      localStorage.setItem(CHAVE, np);
    } catch {}
  };

  const modo = MODOS.find((m) => m.id === modoId) ?? MODOS[0];
  const ativos = new Set(Object.keys(modo.botoes) as Botao[]);
  const lista = ORDEM.filter((b) => ativos.has(b));
  const escolher = (b: Botao) => setSel((atual) => (atual === b ? null : b));

  return (
    <div className="ctl-app">
      <div className="ctl-barra">
        <div className="ctl-plataformas" role="radiogroup" aria-label="Console">
          {(["ps", "xbox"] as Plataforma[]).map((pl) => (
            <button key={pl} type="button" role="radio" aria-checked={p === pl} className="chip" onClick={() => trocarPlataforma(pl)}>
              {pl === "ps" ? "PlayStation" : "Xbox"}
            </button>
          ))}
        </div>
      </div>

      <div className="ctl-modos" role="tablist" aria-label="Situação">
        {MODOS.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={m.id === modo.id}
            className="chip chip-mini"
            onClick={() => {
              setModoId(m.id);
              setSel(null);
            }}
          >
            {m.nome}
          </button>
        ))}
      </div>

      <div className="ctl-palco">
        <div className="ctl-desenho">
          <Controle p={p} ativos={ativos} sel={sel} escolher={escolher} />
          <p className="ctl-ajuda">
            {modo.dica ? <><Cmd texto={modo.dica} p={p} />. </> : null}
            Toque num botão para ver o que ele faz.
          </p>
        </div>

        <ul className="ctl-legenda" aria-live="polite">
          {lista.map((b) => (
            <li key={b} className={sel === b ? "ctl-legenda--sel" : sel ? "ctl-legenda--apagada" : undefined}>
              <button type="button" className="ctl-legenda__botao" onClick={() => escolher(b)} aria-pressed={sel === b}>
                <span className="ctl-legenda__nome"><Cmd texto={NOME_BOTAO[b]} p={p} /></span>
                <span className="ctl-legenda__acoes">
                  {modo.botoes[b]!.map((ac, i) => (
                    <span key={i} className="ctl-legenda__acao">
                      <Cmd texto={ac.t} p={p} /> <Selo nota={ac.nota} />
                    </span>
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <h2 id="tabelas">Todos os comandos</h2>
      <p className="ctl-nota">
        Mostrando no padrão de <b>{p === "ps" ? "PlayStation" : "Xbox"}</b>. Troque o console lá em cima.{" "}
        <b>Toque</b> = apertar e soltar · <b>segure</b> = manter apertado · <b>2x</b> = toque duplo.
      </p>
      <nav className="ctl-indice" aria-label="Seções">
        {SECOES.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="chip chip-mini">{s.titulo.split(":")[0]}</a>
        ))}
        <a href="#macetes" className="chip chip-mini">Macetes</a>
        <a href="#esquemas" className="chip chip-mini">Esquemas</a>
      </nav>

      {SECOES.map((s) => (
        <section key={s.id} id={s.id} className="ctl-secao">
          <h3>{s.titulo}</h3>
          {s.intro && <p><Cmd texto={s.intro} p={p} /></p>}
          <table className="ctl-tabela">
            <thead>
              <tr><th scope="col">Ação</th><th scope="col">Comando</th></tr>
            </thead>
            <tbody>
              {s.linhas.map((ln, i) => (
                <tr key={i}>
                  <td><Cmd texto={ln.acao} p={p} /> <Selo nota={ln.nota} /></td>
                  <td><Cmd texto={ln.cmd} p={p} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {s.rodape && <p className="ctl-nota"><Cmd texto={s.rodape} p={p} /></p>}
        </section>
      ))}

      <h2 id="macetes">Macetes que o tutorial não ensina</h2>
      <ol className="ctl-macetes">
        {MACETES.map((m, i) => (
          <li key={i}>
            <b>{m.acao}</b> <Selo nota={m.nota} />
            <span><Cmd texto={m.cmd} p={p} /></span>
          </li>
        ))}
      </ol>

      <h2 id="esquemas">Esquemas de controle</h2>
      <p>
        Pause → <b>Configurações</b> → <b>Esquema de controle</b>. São três: Padrão, Clássico e Canhoto, com prévia de 8
        situações. Tudo nesta página usa o <b>Padrão</b>.
      </p>
      <div className="ctl-rolagem">
        <table className="ctl-tabela">
          <thead>
            <tr><th scope="col">Ação</th><th scope="col">Padrão</th><th scope="col">Clássico</th><th scope="col">Canhoto</th></tr>
          </thead>
          <tbody>
            {ESQUEMAS.map((e) => (
              <tr key={e.acao}>
                <td>{e.acao}</td>
                <td><Cmd texto={e.padrao} p={p} /></td>
                <td><Cmd texto={e.classico} p={p} /></td>
                <td><Cmd texto={e.canhoto} p={p} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ctl-nota">
        Não dá para trocar um botão específico dentro do jogo. No PS5: Configurações → Acessibilidade → Controles →
        atribuições personalizadas. No Xbox: app Acessórios Xbox → mapeamento de botões. Os avisos na tela continuam
        mostrando o botão original.
      </p>

      <h3>O que mudou em relação ao GTA 5</h3>
      <table className="ctl-tabela">
        <thead>
          <tr><th scope="col">Ação</th><th scope="col">GTA 5</th><th scope="col">GTA 6</th></tr>
        </thead>
        <tbody>
          {MUDOU_GTA5.map((m) => (
            <tr key={m.acao}>
              <td>{m.acao}</td>
              <td><Cmd texto={m.antes} p={p} /></td>
              <td><Cmd texto={m.agora} p={p} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Ajustes que valem mexer antes de jogar</h2>
      <ul>
        {AJUSTES.map((aj) => (
          <li key={aj.titulo}><b>{aj.titulo}:</b> {aj.texto}</li>
        ))}
      </ul>
    </div>
  );
}
