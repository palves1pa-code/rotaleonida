import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { BancoLista } from "@/components/banco/BancoLista";
import { FonteArmas } from "@/components/banco/Fontes";
import { ATR_ARMA, resumoLista, armasBanco } from "@/lib/servidor/catalogo";

export const metadata: Metadata = {
  title: "Todas as armas do GTA 6: dano, precisão, alcance e preço",
  description:
    "Banco com as armas de Leonida por tipo: dano, precisão, manuseio e alcance do menu do jogo, carregador, preço na loja e como conseguir.",
  alternates: { canonical: "/armas" },
};

export default function PaginaArmas() {
  const itens = armasBanco();
  const comStats = itens.filter((i) => i.stats.some((s) => s != null)).length;
  return (
    <Pagina>
      <h1>Armas</h1>
      <p className="h1-sub">
        {itens.length} armas de Leonida, {comStats} com os atributos do menu do jogo. Filtre por classe, ordene pelo que importa e
        abra a ficha completa. Para escolher entre duas, use o{" "}
        <Link prefetch={false} href="/armeiro">
          comparador do Armeiro
        </Link>
        .
      </p>
      <BancoLista itens={itens.map(resumoLista)} tipo="arma" atributos={ATR_ARMA} base="/armas" />
      <p className="fonte-dados">
        <FonteArmas />
      </p>
    </Pagina>
  );
}
