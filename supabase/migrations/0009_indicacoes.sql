-- Rota Leonida: programa de indicação do Passe Leonida.
-- - Cada usuário tem um código (indicadores). Quem compra pelo link fica ligado a quem indicou (indicados).
-- - Cada compra aprovada de um indicado vira uma indicação "pendente"; depois de 7 dias sem reembolso fica "valida".
-- - Sem Passe: 5 indicações válidas liberam o Passe grátis. Com Passe: cada indicação válida rende 10% de comissão (em R$).
-- - Comissão sai por PIX, à mão, pelo /admin (saques). Só o servidor (service_role) grava aqui.

create table if not exists public.indicadores (
  user_id uuid primary key references auth.users (id) on delete cascade,
  codigo text not null unique check (codigo ~ '^[A-Z0-9]{4,12}$'),
  pix_tipo text check (pix_tipo in ('cpf', 'email', 'telefone', 'aleatoria')),
  pix_chave text check (char_length(pix_chave) <= 140),
  pix_nome text check (char_length(pix_nome) <= 120),
  criado_em timestamptz not null default now()
);

-- Quem indicou cada comprador (o primeiro link vale; ninguém indica a si mesmo)
create table if not exists public.indicados (
  comprador_id uuid primary key references auth.users (id) on delete cascade,
  indicador_id uuid not null references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now(),
  check (comprador_id <> indicador_id)
);
create index if not exists indicados_indicador on public.indicados (indicador_id);

create table if not exists public.indicacoes (
  pagamento_id text primary key,
  indicador_id uuid not null references auth.users (id) on delete cascade,
  comprador_id uuid references auth.users (id) on delete set null,
  valor numeric(10, 2) not null,
  moeda text not null default 'BRL',
  valor_brl numeric(10, 2) not null,
  status text not null default 'pendente' check (status in ('pendente', 'valida', 'estornada')),
  -- definido quando fica válida: conta para o Passe grátis ou rende comissão
  tipo text check (tipo in ('passe', 'comissao')),
  comissao_brl numeric(10, 2) not null default 0,
  aprovada_em timestamptz not null default now(),
  valida_em timestamptz,
  criado_em timestamptz not null default now()
);
create index if not exists indicacoes_indicador on public.indicacoes (indicador_id);
create index if not exists indicacoes_pendentes on public.indicacoes (status, aprovada_em);

create table if not exists public.saques (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  valor_brl numeric(10, 2) not null check (valor_brl > 0),
  pix_tipo text,
  pix_chave text not null,
  pix_nome text,
  status text not null default 'pedido' check (status in ('pedido', 'pago', 'recusado')),
  pedido_em timestamptz not null default now(),
  pago_em timestamptz,
  observacao text,
  pago_por text
);
create index if not exists saques_user on public.saques (user_id);

alter table public.indicadores enable row level security;
alter table public.indicados enable row level security;
alter table public.indicacoes enable row level security;
alter table public.saques enable row level security;
revoke all on public.indicadores, public.indicados, public.indicacoes, public.saques from anon, authenticated;
grant all on public.indicadores, public.indicados, public.indicacoes, public.saques to service_role;
