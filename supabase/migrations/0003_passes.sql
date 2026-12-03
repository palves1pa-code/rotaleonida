-- Rota Leonida: Passe Leonida (pagamento único pelo Mercado Pago).
-- Só o servidor (chave service_role, nas rotas /api/passe/*) grava aqui.
-- O usuário logado só consegue LER o próprio passe.

create table if not exists public.passes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null check (status in ('ativo', 'reembolsado')),
  pagamento_id text not null,
  valor numeric(10, 2) not null,
  metodo text,                                -- pix, credit_card, ...
  pago_em timestamptz,
  atualizado_em timestamptz not null default now()
);

-- Histórico de cada pagamento recebido pelo aviso (webhook) do Mercado Pago
create table if not exists public.pagamentos (
  pagamento_id text primary key,
  user_id uuid references auth.users (id) on delete set null,
  status text not null,                       -- approved, pending, rejected, refunded, charged_back...
  valor numeric(10, 2),
  metodo text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists pagamentos_user_id on public.pagamentos (user_id);

alter table public.passes enable row level security;
alter table public.pagamentos enable row level security;

create policy "ler o próprio passe" on public.passes
  for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.passes from anon, authenticated;
revoke all on public.pagamentos from anon, authenticated;
grant select on public.passes to authenticated;
