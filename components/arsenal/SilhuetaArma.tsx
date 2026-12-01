import { SILHUETAS } from "./silhuetas";

/** Placa verde com a silhueta (arte própria) do tipo de arma */
export function SilhuetaArma({ tipo, largura = 72 }: { tipo: string; largura?: number }) {
  const d = SILHUETAS[tipo];
  return (
    <span className="silhueta-arma" style={{ width: largura }} aria-hidden>
      <svg viewBox="0 0 120 48" width="100%" height="100%">
        {d && <path d={d} fill="currentColor" fillRule="evenodd" />}
      </svg>
    </span>
  );
}
