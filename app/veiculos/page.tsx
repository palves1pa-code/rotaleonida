import type { Metadata } from "next";
import Link from "next/link";
import { Pagina } from "@/components/Pagina";
import { BancoLista } from "@/components/banco/BancoLista";
import { FonteVeiculos } from "@/components/banco/Fontes";
import { ATR_VEICULO, resumoLista, veiculosBanco } from "@/lib/servidor/catalogo";

export const metadata: Metadata = {
  title: "Todos os veículos do GTA 6: velocidade, aceleração e valor de venda",
  description:
    "Banco com os veículos de Leonida por classe: velocidade, aceleração, dirigibilidade e resistência do menu do jogo, especificações e valor de venda.",
  alternates: { canonical: "/veiculos" },
};

export default function PaginaVeiculos() {
  const itens = veiculosBanco();
  const comStats = itens.filter((i) => i.stats.some((s) => s != null)).length;
  return (
    <Pagina>
      <h1>Veículos</h1>
      <p className="h1-sub">
        {itens.length} veículos de Leonida, {comStats} com os atributos do menu do jogo. Filtre por classe, ordene pelo que importa e
        abra a ficha completa. Para escolher entre dois, use o{" "}
        <Link prefetch={false} href="/oficina">
          comparador da Oficina
        </Link>
        .
      </p>
      <BancoLista itens={itens.map(resumoLista)} tipo="veiculo" atributos={ATR_VEICULO} base="/veiculos" />
      <p className="fonte-dados">
        <FonteVeiculos />
      </p>
    </Pagina>
  );
}
