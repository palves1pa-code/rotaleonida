import { AppMapa } from "@/components/AppMapa";
import { BoasVindas } from "@/components/BoasVindas";
import { PONTOS } from "@/lib/dados";

export default function Inicio() {
  return (
    <>
      <h1 className="so-leitor">Rota Leonida: mapa interativo de Leonida em português</h1>
      <AppMapa />
      <BoasVindas totalPontos={PONTOS.length} />
    </>
  );
}
