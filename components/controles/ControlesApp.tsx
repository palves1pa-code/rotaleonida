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

// Desenho de contorno no formato real de cada controle (DualSense e Xbox Series), sem logos.
// Coordenadas no viewBox "55 105 600 440".
type Props = { p: Plataforma; ativos: Set<Botao>; sel: Botao | null; escolher: (b: Botao) => void };

function useBotao({ p, ativos, sel, escolher }: Props) {
  const r = ROTULOS[p];
  return (b: Botao) => ({
    className: `ctl-btn${ativos.has(b) ? " ctl-btn--ativo" : ""}${sel === b ? " ctl-btn--sel" : ""}`,
    role: "button",
    tabIndex: ativos.has(b) ? 0 : -1,
    "aria-label": NOME_BOTAO[b].replace(/\[([^\]]+)\]/g, (_: string, id: string) => r[id] ?? id),
    "aria-pressed": sel === b,
    onClick: () => escolher(b),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        escolher(b);
      }
    },
  });
}

function Face({ cx, cy, d, raio, props, p }: { cx: number; cy: number; d: number; raio: number; props: ReturnType<typeof useBotao>; p: Plataforma }) {
  const r = ROTULOS[p];
  const fs: { b: Botao; dx: number; dy: number }[] = [
    { b: "T", dx: 0, dy: -d }, { b: "O", dx: d, dy: 0 }, { b: "X", dx: 0, dy: d }, { b: "Q", dx: -d, dy: 0 },
  ];
  return (
    <>
      {fs.map((f) => (
        <g key={f.b} {...props(f.b)}>
          <circle cx={cx + f.dx} cy={cy + f.dy} r={raio} />
          <text x={cx + f.dx} y={cy + f.dy + 7} className={`ctl-txt-face ctl-face-${p}-${f.b}`}>{r[f.b]}</text>
        </g>
      ))}
    </>
  );
}

function Analogico({ b, cx, cy, rotulo, props }: { b: Botao; cx: number; cy: number; rotulo: string; props: ReturnType<typeof useBotao> }) {
  return (
    <g {...props(b)}>
      <circle cx={cx} cy={cy} r="34" />
      <circle className="ctl-topo" cx={cx} cy={cy} r="25" />
      <circle className="ctl-topo-borda" cx={cx} cy={cy} r="19" />
      <text x={cx} y={cy + 5} className="ctl-txt-peq">{rotulo}</text>
    </g>
  );
}

function ControlePS(pr: Props) {
  const props = useBotao(pr);
  const r = ROTULOS.ps;
  // Direcional do DualSense: quatro teclas separadas com ponta para o centro
  const cx = 165, cy = 252;
  const seta = (rot: number) =>
    `M ${cx - 14} ${cy - 46} L ${cx + 14} ${cy - 46} Q ${cx + 17} ${cy - 46} ${cx + 17} ${cy - 42} L ${cx + 17} ${cy - 22} L ${cx} ${cy - 8} L ${cx - 17} ${cy - 22} L ${cx - 17} ${cy - 42} Q ${cx - 17} ${cy - 46} ${cx - 14} ${cy - 46} Z`;
  const setas: { b: Botao; rot: number }[] = [{ b: "↑", rot: 0 }, { b: "→", rot: 90 }, { b: "↓", rot: 180 }, { b: "←", rot: 270 }];
  return (
    <svg className="ctl-svg" viewBox="55 105 600 440" role="group" aria-label="Controle DualSense (PlayStation 5)">
      {/* Gatilhos L2/R2 aparecendo atrás, bumpers L1/R1 no topo */}
      <g {...props("L2")}>
        <path d="M140 150 C140 128 160 118 178 118 C198 118 214 128 214 150 Z" />
        <text x="177" y="142" className="ctl-txt-peq">{r.L2}</text>
      </g>
      <g {...props("R2")}>
        <path d="M496 150 C496 128 512 118 532 118 C550 118 570 128 570 150 Z" />
        <text x="533" y="142" className="ctl-txt-peq">{r.R2}</text>
      </g>
      <g {...props("L1")}>
        <path d="M128 172 C132 156 150 148 180 148 C205 148 220 154 224 166 L218 172 Z" />
        <text x="176" y="166" className="ctl-txt-peq">{r.L1}</text>
      </g>
      <g {...props("R1")}>
        <path d="M486 166 C490 154 505 148 530 148 C560 148 578 156 582 172 L492 172 Z" />
        <text x="534" y="166" className="ctl-txt-peq">{r.R1}</text>
      </g>

      <path
        className="ctl-corpo"
        d="M150 162 C190 154 228 160 240 164 L470 164 C482 160 520 154 560 162 C600 172 620 232 635 330 C645 400 650 470 625 510 C605 535 570 530 555 505 C535 470 520 420 495 402 C470 390 420 387 355 387 C290 387 240 390 215 402 C190 420 175 470 155 505 C140 530 105 535 85 510 C60 470 65 400 75 330 C90 232 110 172 150 162 Z"
      />
      {/* Painel escuro central e poços dos analógicos */}
      <path className="ctl-linha" d="M232 300 C250 296 300 296 355 296 C410 296 460 296 478 300 C500 330 505 372 495 402 M232 300 C210 330 205 372 215 402" />
      <circle className="ctl-linha ctl-tracejada" cx="270" cy="338" r="46" />
      <circle className="ctl-linha ctl-tracejada" cx="440" cy="338" r="46" />
      {/* Barras de luz ao lado do touchpad */}
      <path className="ctl-linha" d="M232 172 L246 282 M478 172 L464 282" />

      <g {...props("TP")}>
        <path d="M244 168 L466 168 L455 276 Q452 292 436 292 L274 292 Q258 292 255 276 Z" />
        <text x="355" y="236" className="ctl-txt-peq">{r.TP}</text>
      </g>
      {/* Botão Create (sem função mapeada) e Options */}
      <rect className="ctl-deco" x="212" y="176" width="10" height="26" rx="5" transform="rotate(-14 217 189)" />
      <g {...props("OPT")}>
        <rect x="488" y="176" width="10" height="26" rx="5" transform="rotate(14 493 189)" />
      </g>
      {/* Alto-falante, botão central e mudo (decoração, sem logo) */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} className="ctl-deco-pt" cx={338 + i * 7} cy={306} r="2" />
      ))}
      <circle className="ctl-deco" cx="355" cy="336" r="12" />
      <rect className="ctl-deco" x="343" y="362" width="24" height="7" rx="3.5" />

      {setas.map((s) => (
        <g key={s.b} {...props(s.b)}>
          <path d={seta(s.rot)} transform={`rotate(${s.rot} ${cx} ${cy})`} />
        </g>
      ))}

      <Face cx={540} cy={252} d={42} raio={19} props={props} p="ps" />
      <Analogico b="AE" cx={270} cy={338} rotulo={r.L3} props={props} />
      <Analogico b="AD" cx={440} cy={338} rotulo={r.R3} props={props} />
    </svg>
  );
}

function ControleXbox(pr: Props) {
  const props = useBotao(pr);
  const r = ROTULOS.xbox;
  const dx = 285, dy = 330;
  return (
    <svg className="ctl-svg" viewBox="55 105 600 440" role="group" aria-label="Controle Xbox Series">
      <g {...props("L2")}>
        <path d="M164.3 163.6 C162.5 138.1 179.2 124.4 201.5 124.4 C223.9 124.4 238.8 136.2 240.6 159.7 Z" />
        <text x="196" y="148" className="ctl-txt-peq">{r.L2}</text>
      </g>
      <g {...props("R2")}>
        <path d="M469.4 159.7 C471.2 136.2 486.1 124.4 508.5 124.4 C530.8 124.4 547.5 138.1 545.6 163.6 Z" />
        <text x="514" y="148" className="ctl-txt-peq">{r.R2}</text>
      </g>
      <g {...props("L1")}>
        <path d="M129 198.9 C142 169.5 173.6 155.8 220.2 153.8 C252.7 152.8 275.9 155.8 292.7 161.6 L290.8 173.4 C268.5 167.5 246.2 165.6 222 166.5 C181.1 169.5 155 183.2 140.2 206.7 Z" />
        <text x="201" y="166" className="ctl-txt-peq">{r.L1}</text>
      </g>
      <g {...props("R1")}>
        <path d="M581 198.9 C568 169.5 536.4 155.8 489.9 153.8 C457.3 152.8 434.1 155.8 417.3 161.6 L419.2 173.4 C441.5 167.5 463.8 165.6 488 166.5 C528.9 169.5 555 183.2 569.8 206.7 Z" />
        <text x="509" y="166" className="ctl-txt-peq">{r.R1}</text>
      </g>

      <path
        className="ctl-corpo"
        d="M164.3 175.4 C220.2 163.6 294.6 169.5 355 169.5 C415.4 169.5 489.9 163.6 545.6 175.4 C587.5 187.1 608.9 238.1 621.9 322.4 C633.1 398.8 634.9 459.6 610.8 498.8 C592.1 526.2 555 523.3 539.1 496.8 C520.5 462.5 502.9 420.4 480.6 402.7 C454.5 385.1 415.4 383.1 355 383.1 C294.6 383.1 255.5 385.1 229.4 402.7 C207.1 420.4 189.5 462.5 170.9 496.8 C155 523.3 117.8 526.2 99.2 498.8 C75.1 459.6 76.9 398.8 88.1 322.4 C101.1 238.1 122.5 187.1 164.3 175.4 Z"
      />
      {/* Linha da tampa frontal */}
      <path className="ctl-linha" d="M136.4 238.1 C155 198.9 210.8 189.1 266.6 189.1 L443.4 189.1 C499.1 189.1 555 198.9 573.5 238.1 M210.8 383.1 C201.5 359.6 207.1 330.2 223.9 312.6 M499.1 383.1 C508.5 359.6 502.9 330.2 486.1 312.6" />

      {/* Botão Xbox (decoração, sem logo), View, Share e Menu */}
      <circle className="ctl-deco" cx="355" cy="203" r="19" />
      <g {...props("TP")}>
        <circle cx="315" cy="246" r="11" />
        <text x="315" y="274" className="ctl-txt-peq">{r.TP}</text>
      </g>
      <rect className="ctl-deco" x="345" y="242" width="20" height="10" rx="5" />
      <g {...props("OPT")}>
        <circle cx="395" cy="246" r="11" />
        <text x="395" y="274" className="ctl-txt-peq">{r.OPT}</text>
      </g>

      {/* Direcional em cruz */}
      <circle className="ctl-linha" cx={dx} cy={dy} r="40" />
      {([
        { b: "↑", x: dx - 13, y: dy - 36, w: 26, h: 30 },
        { b: "↓", x: dx - 13, y: dy + 6, w: 26, h: 30 },
        { b: "←", x: dx - 36, y: dy - 13, w: 30, h: 26 },
        { b: "→", x: dx + 6, y: dy - 13, w: 30, h: 26 },
      ] as { b: Botao; x: number; y: number; w: number; h: number }[]).map((s) => (
        <g key={s.b} {...props(s.b)}>
          <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="5" />
        </g>
      ))}

      <Face cx={507} cy={248} d={34} raio={17} props={props} p="xbox" />
      <Analogico b="AE" cx={201} cy={252} rotulo={r.L3} props={props} />
      <Analogico b="AD" cx={427} cy={330} rotulo={r.R3} props={props} />
    </svg>
  );
}

function Controle(pr: Props) {
  return pr.p === "ps" ? <ControlePS {...pr} /> : <ControleXbox {...pr} />;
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
            Toque num botão para ver o que ele faz. Desenho na proporção real: {p === "ps" ? "DualSense, 16 × 10,6 cm" : "Xbox Series, cerca de 15,3 × 10,2 cm"}.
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
