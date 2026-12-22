"use client";
// Na busca do mapa: veículos e armas do banco que batem com o termo (muitos não têm local no mapa).
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Car, Crosshair } from "lucide-react";
import { urlDados } from "@/lib/versao";

type Linha = [string, string, string, string, string?];
let cache: Promise<Linha[]> | null = null;
const carregar = () =>
  (cache ??= fetch(urlDados("banco-busca.json"))
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []));
const sem = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/'/g, "");

export function BuscaBanco({ termo }: { termo: string }) {
  const [lista, setLista] = useState<Linha[] | null>(null);
  useEffect(() => {
    if (termo.trim().length >= 3 && !lista) carregar().then(setLista);
  }, [termo, lista]);
  const achados = useMemo(() => {
    const palavras = sem(termo).split(/\s+/).filter(Boolean);
    if (!lista || !palavras.length || termo.trim().length < 3) return [];
    return lista.filter((l) => {
      const alvo = sem(`${l[2]} ${l[4] ?? ""}`);
      return palavras.every((w) => alvo.includes(w));
    });
  }, [lista, termo]);
  if (!achados.length) return null;
  return (
    <section className="resultados busca-banco">
      <h2>No banco de veículos e armas ({achados.length})</h2>
      <ul>
        {achados.slice(0, 12).map(([t, id, nome, grupo]) => (
          <li key={t + id}>
            <Link prefetch={false} href={`/${t === "v" ? "veiculos" : "armas"}/${id}`}>
              {t === "v" ? <Car size={18} aria-hidden /> : <Crosshair size={18} aria-hidden />}
              <span>
                <b>{nome}</b>
                <small>{grupo} · atributos e ficha</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {achados.length > 12 && (
        <p className="dica">
          <Link prefetch={false} href={achados.every((a) => a[0] === "v") ? "/veiculos" : "/armas"}>
            Ver todos no banco
          </Link>
        </p>
      )}
    </section>
  );
}
