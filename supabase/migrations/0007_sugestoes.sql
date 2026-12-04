-- Sugestões da comunidade: local novo ou erro num local existente.
-- Qualquer pessoa envia (pela API, com limite por IP); só o admin modera.
create table if not exists public.sugestoes (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  tipo text not null check (tipo in ('novo', 'erro')),
  ponto_id text,
  categoria text,
  nome text,
  descricao text not null check (char_length(descricao) between 3 and 1000),
  lng double precision,
  lat double precision,
  user_id uuid references auth.users(id) on delete set null,
  ip_hash text,
  status text not null default 'pendente' check (status in ('pendente', 'aprovada', 'recusada')),
  moderado_por text,
  moderado_em timestamptz,
  observacao text
);
create index if not exists sugestoes_status_idx on public.sugestoes (status, criado_em desc);
create index if not exists sugestoes_ip_idx on public.sugestoes (ip_hash, criado_em desc);
alter table public.sugestoes enable row level security;
-- sem políticas para anon/authenticated: tudo passa pela API com a service role
grant select, insert, update, delete on public.sugestoes to service_role;
