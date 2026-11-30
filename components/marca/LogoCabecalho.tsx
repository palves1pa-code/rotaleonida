import { MARCA } from "@/lib/marca";

/** Logo horizontal para fundo escuro, direto de /brand (não redesenhar em CSS) */
export function LogoCabecalho() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={MARCA.logoHorizontalEscuro} alt="Rota Leonida" width={448} height={88} className="logo-cabecalho" />;
}
