"use client";
// Valor de venda do carro: só com o Passe (o preço da arma na loja é aberto)
import { Lock } from "lucide-react";
import { formatarNumero } from "@/lib/texto";
import { passe, useBloqueado } from "@/lib/passe";

export function ValorItem({ valor, pago }: { valor: number; pago: boolean }) {
  const bloqueado = useBloqueado();
  if (pago && bloqueado)
    return (
      <button className="chip chip-passe" onClick={() => passe.abrir("valor")}>
        <b className="plano-borrado" aria-hidden>
          $••.•••
        </b>
        <Lock size={13} strokeWidth={2.5} aria-hidden /> Ver com o Passe
      </button>
    );
  return <b>${formatarNumero(valor)}</b>;
}
