import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Pagina } from "@/components/Pagina";
import { VERSOES, dataBr, totalIncluido } from "@/lib/novidades";
import { formatarNumero } from "@/lib/texto";

export const metadata: Metadata = {
  title: "Novidades",
  description: "Tudo o que entrou no Rota Leonida, versão por versão.",
  alternates: { canonical: "/novidades" },
};

export default function PaginaNovidades() {
  return (
    <Pagina>
      <span className="rotulo-placa">Versão {VERSOES[0].versao}</span>
      <h1>Novidades</h1>
      <p>Tudo o que entrou no mapa, versão por versão. A mais nova fica no topo.</p>
      {VERSOES.map((v) => (
        <section key={v.versao} className="novidades-versao">
          <h2>
            Versão {v.versao} <small>{dataBr(v.data)}</small>
          </h2>
          <p>
            {v.titulo}. {v.itens.length} novidades, {formatarNumero(totalIncluido(v))} itens incluídos.
          </p>
          <ul className="novidades__lista">
            {v.itens.map((i) => {
              const corpo = (
                <>
                  <span className="novidades__emoji" aria-hidden>
                    {i.emoji}
                  </span>
                  <span className="novidades__txt">{i.texto}</span>
                  {i.qtd && i.qtd > 1 ? (
                    <span className="novidades__qtd">
                      +{formatarNumero(i.qtd)} <small>{i.rotulo}</small>
                    </span>
                  ) : (
                    <span className="novidades__qtd novidades__qtd--novo">novo</span>
                  )}
                </>
              );
              return (
                <li key={i.texto}>
                  {i.link ? (
                    <Link prefetch={false} href={i.link}>
                      {corpo}
                      <ChevronRight size={16} aria-hidden className="novidades__seta" />
                    </Link>
                  ) : (
                    <div>{corpo}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </Pagina>
  );
}
