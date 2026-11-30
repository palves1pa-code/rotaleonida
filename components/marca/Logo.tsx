// Marca própria da Rota Leonida: sol retrô listrado + palavra "Rota" em neon + "LEONIDA".
export function SolRetro({ tamanho = 32 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="rl-sol" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd23f" />
          <stop offset="0.55" stopColor="#ff8a3d" />
          <stop offset="1" stopColor="#ff3ea5" />
        </linearGradient>
        <clipPath id="rl-corte">
          <rect x="0" y="0" width="64" height="34" />
          <rect x="0" y="37" width="64" height="4" />
          <rect x="0" y="44" width="64" height="3" />
          <rect x="0" y="50" width="64" height="2" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="24" fill="url(#rl-sol)" clipPath="url(#rl-corte)" />
      <path d="M8 56h48" stroke="#2ef2ff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ compacto = false }: { compacto?: boolean }) {
  return (
    <span className={`logo ${compacto ? "logo-compacto" : ""}`}>
      <SolRetro tamanho={compacto ? 30 : 48} />
      <span className="logo-texto">
        <span className="logo-rota">Rota</span>
        <span className="logo-leonida">LEONIDA</span>
      </span>
    </span>
  );
}
