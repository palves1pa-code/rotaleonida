import { MARCA } from "@/lib/marca";

/**
 * Logo da barra de cima, direto de /brand (não redesenhar em CSS).
 * Placa compacta quando cabe com pelo menos 120 px; no celular apertado, o ícone do app (regra do manual v3).
 */
export function LogoCabecalho() {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={MARCA.logoCompactoEscuro} alt="Rota Leonida" width={960} height={294} className="logo-cabecalho" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/icon/icon.svg" alt="Rota Leonida" width={40} height={40} className="logo-cabecalho-icone" />
    </>
  );
}
