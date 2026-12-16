// Garagem ideal: junta o nosso catálogo (atributos de fábrica, registro, venda, onde achar) com os
// atributos estimados com tunagem máxima e o custo dessa tunagem publicados pelo GTA Boss (uso autorizado).
// Roda só no servidor; a página passa a lista enxuta para o componente.
import catalogo from "@/data/veiculos.json";
import boss from "@/data/garagem-boss.json";
import { temFotoVeiculo } from "@/lib/fotoVeiculo";

export type Cinco = [number, number, number, number, number]; // velocidade, aceleração, asfalto, terra, resistência

export interface CarroGaragem {
  id: string;
  n: string; // nome
  c: string; // classe
  s?: 1; // Standout
  e?: string; // oficina especialista
  l?: number; // lugares
  st: Cinco; // de fábrica (0 a 10)
  mx?: Cinco; // tunagem máxima para asfalto
  mxC?: number; // custo dessa tunagem
  mo?: Cinco; // tunagem máxima para terra
  moC?: number;
  r?: number; // custo de registro
  nr?: 1; // não dá para registrar
  v?: number; // valor de venda
  p?: string; // slug do ponto no mapa
  a?: string; // região
  ft?: 1; // tem foto em /midia/v/<id>.webp
}

interface Veic {
  id: string; nome: string; classe?: string; standout?: boolean; especialista?: string; lugares?: number;
  stats?: Record<string, number>; registro?: number; registravel?: boolean; venda?: number; mapa?: string; regiao?: string;
}
interface Boss {
  max?: (number | null)[]; maxCusto?: number | null; maxOff?: (number | null)[]; maxOffCusto?: number | null;
  registro?: number; venda?: number; registravel?: boolean | null;
}

const FORA = new Set(["Barco", "Avião", "Helicóptero", "Aeronave", "Bicicleta", "Industrial", "Militar", "Emergência", "Serviço", "Comercial"]);
const um = (x: number) => Math.round(x * 10) / 10;
const cinco = (a?: (number | null)[]): Cinco | undefined =>
  a && a.length === 5 && a.every((x) => typeof x === "number") ? (a.map((x) => um(x as number)) as Cinco) : undefined;

export function carrosGaragem(): CarroGaragem[] {
  const b = boss as unknown as Record<string, Boss>;
  return (catalogo as unknown as { veiculos: Veic[] }).veiculos
    .filter((v) => v.stats && Object.values(v.stats).some((x) => x > 0) && !FORA.has(v.classe ?? ""))
    .map((v): CarroGaragem => {
      const x = b[v.id] ?? {};
      const s = v.stats!;
      const st = [s.velocidade, s.aceleracao, s.asfalto, s.terra, s.resistencia].map((n) => um((n ?? 0) / 10)) as Cinco;
      const registro = v.registro ?? x.registro;
      const venda = v.venda ?? x.venda;
      const naoRegistra = v.registravel === false || x.registravel === false;
      const c: CarroGaragem = { id: v.id, n: v.nome, c: v.classe ?? "Outros", st };
      if (v.standout) c.s = 1;
      if (v.especialista) c.e = v.especialista;
      if (v.lugares) c.l = v.lugares;
      const mx = cinco(x.max), mo = cinco(x.maxOff);
      if (mx) { c.mx = mx; if (x.maxCusto != null) c.mxC = x.maxCusto; }
      if (mo) { c.mo = mo; if (x.maxOffCusto != null) c.moC = x.maxOffCusto; }
      if (naoRegistra) c.nr = 1;
      else if (registro != null) c.r = registro;
      if (venda != null) c.v = venda;
      if (v.mapa) c.p = v.mapa;
      if (v.regiao) c.a = v.regiao;
      if (temFotoVeiculo(v.id)) c.ft = 1;
      return c;
    });
}
