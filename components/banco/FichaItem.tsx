// Página de um veículo ou arma: foto, classe, atributos do jogo (0 a 10) e especificações.
import Link from "next/link";
import { ChevronRight, GitCompareArrows, MapPin } from "lucide-react";
import type { ItemBanco } from "@/lib/servidor/catalogo";
import { BarraAtributo, FotoItem } from "./BancoLista";
import { CORES_ATR } from "./cores";
import { ValorItem } from "./ValorItem";

interface Props {
  item: ItemBanco;
  tipo: "veiculo" | "arma";
  atributos: string[];
  base: string;
  rotuloBase: string;
  fonte: React.ReactNode;
  comparar: string;
  vizinhos: { anterior?: ItemBanco; proximo?: ItemBanco };
}

export function FichaItem({ item, tipo, atributos, base, rotuloBase, fonte, comparar, vizinhos }: Props) {
  const temStats = item.stats.some((s) => s != null);
  return (
    <>
      <nav className="migalhas" aria-label="Você está em">
        <Link prefetch={false} href={base}>
          {rotuloBase}
        </Link>{" "}
        <ChevronRight size={12} aria-hidden /> <span>{item.grupo}</span>
      </nav>
      <section className="banco-heroi">
        <FotoItem foto={item.foto} silhueta={item.silhueta} nome={item.nome} tipo={tipo} grande />
        <div>
          <span className="rotulo-placa">
            {item.standout ? "Standout · " : ""}
            {item.grupo}
          </span>
          <h1>{item.nome}</h1>
          {item.inspiracao && <p className="h1-sub">Inspirado em {item.inspiracao}.</p>}
          {item.descricao && <p className="h1-sub">{item.descricao}</p>}
          {item.valor != null && (
            <p className="banco-valor">
              <small>{tipo === "veiculo" ? "Vale na venda" : "Preço na loja"}</small> <ValorItem valor={item.valor} pago={tipo === "veiculo"} />
            </p>
          )}
          {item.registro != null && (
            <p className="banco-valor">
              <small>Custo de registro</small> <b>${item.registro.toLocaleString("pt-BR")}</b>
            </p>
          )}
          <div className="banco-acoes">
            {item.mapa && (
              <Link prefetch={false} className="btn btn-principal" href={`/?p=${item.mapa}`}>
                <MapPin size={16} aria-hidden /> Ver no mapa
              </Link>
            )}
            <Link prefetch={false} className="btn" href={comparar}>
              <GitCompareArrows size={16} aria-hidden /> Comparar
            </Link>
          </div>
        </div>
      </section>

      <section className="banco-bloco" aria-labelledby="desempenho">
        <h2 id="desempenho">Desempenho</h2>
        <p className="dica">As notas do próprio menu do jogo, de 0 a 10.</p>
        {temStats ? (
          atributos.map((a, k) => <BarraAtributo key={a} nome={a} valor={item.stats[k]} cor={CORES_ATR[k]} />)
        ) : (
          <p>Os atributos deste {tipo === "veiculo" ? "veículo" : "item"} ainda não foram publicados pelas nossas fontes.</p>
        )}
      </section>

      {item.specs.length > 0 && (
        <section className="banco-bloco" aria-labelledby="especificacoes">
          <h2 id="especificacoes">Especificações</h2>
          <dl className="banco-specs">
            {item.specs.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {item.onde && (
        <section className="banco-bloco" aria-labelledby="onde">
          <h2 id="onde">{tipo === "veiculo" ? "Onde achar" : "Como conseguir"}</h2>
          <p>{item.onde}</p>
        </section>
      )}

      <nav className="banco-vizinhos" aria-label="Outros">
        {vizinhos.anterior && (
          <Link prefetch={false} href={`${base}/${vizinhos.anterior.id}`}>
            ← {vizinhos.anterior.nome}
          </Link>
        )}
        {vizinhos.proximo && (
          <Link prefetch={false} href={`${base}/${vizinhos.proximo.id}`}>
            {vizinhos.proximo.nome} →
          </Link>
        )}
      </nav>
      <p className="fonte-dados">{fonte}</p>
    </>
  );
}
