-- Rota Leonida: painel /admin.
-- Quem está em public.admins pode ver os usuários e liberar/revogar o Passe à mão (só pelo servidor, com a service_role).
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- Passe liberado à mão (ex.: comprou e não liberou, mandou o comprovante no WhatsApp)
alter table public.passes drop constraint if exists passes_status_check;
alter table public.passes add constraint passes_status_check check (status in ('ativo', 'reembolsado', 'revogado'));
alter table public.passes add column if not exists origem text not null default 'mercadopago'; -- mercadopago | manual
alter table public.passes add column if not exists observacao text;

-- O admin é cadastrado direto no banco (não fica no código):
--   insert into public.admins (user_id) select id from auth.users where email = '<e-mail do login>';
