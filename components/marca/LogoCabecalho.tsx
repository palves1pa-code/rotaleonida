import { MARCA } from "@/lib/marca";

/** Logo compacto para fundo escuro (barra superior), direto de /brand (não redesenhar em CSS) */
export function LogoCabecalho() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={MARCA.logoCompactoEscuro} alt="Rota Leonida" width={460} height={96} className="logo-cabecalho" />;
}
