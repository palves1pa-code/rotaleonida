-- Rota Leonida: Looks da galera.
-- Quem está logado escolhe um nome de usuário (perfis), envia um print do jogo (guardado no R2 pela
-- função assinar-foto) e marca as peças do catálogo. O look só aparece para todos depois que um admin aprova.

-- Quem é admin (a tabela admins não é legível pelo usuário; esta função responde só sim/não)
create or replace function public.e_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.e_admin() from public;
grant execute on function public.e_admin() to anon, authenticated;

-- ---------- perfis (nome de usuário público) ----------
create table if not exists public.perfis (
  user_id uuid primary key references auth.users (id) on delete cascade,
  usuario text not null unique check (usuario ~ '^[a-z0-9_.]{3,20}$'),
  bloqueado boolean not null default false,
  criado_em timestamptz not null default now()
);
alter table public.perfis enable row level security;

drop policy if exists "perfis visiveis" on public.perfis;
create policy "perfis visiveis" on public.perfis for select using (true);
drop policy if exists "cria o proprio perfil" on public.perfis;
create policy "cria o proprio perfil" on public.perfis for insert to authenticated
  with check ((select auth.uid()) = user_id and bloqueado = false);
drop policy if exists "admin bloqueia" on public.perfis;
create policy "admin bloqueia" on public.perfis for update to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

revoke all on public.perfis from anon, authenticated;
grant select on public.perfis to anon, authenticated;
grant insert (user_id, usuario) on public.perfis to authenticated;
grant update (bloqueado) on public.perfis to authenticated;
grant all on public.perfis to service_role;

-- ---------- looks da galera ----------
create table if not exists public.looks_galera (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.perfis (user_id) on delete cascade,
  titulo text not null check (char_length(titulo) between 3 and 60),
  quem text not null check (quem in ('J', 'L')),
  pecas text[] not null check (cardinality(pecas) between 1 and 20),
  foto text not null check (foto ~ '^galera/[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg)$'),
  status text not null default 'pendente' check (status in ('pendente', 'aprovado', 'recusado')),
  motivo text check (char_length(motivo) <= 300),
  criado_em timestamptz not null default now(),
  moderado_em timestamptz
);
create index if not exists looks_galera_status_criado on public.looks_galera (status, criado_em desc);
create index if not exists looks_galera_user on public.looks_galera (user_id, criado_em desc);
alter table public.looks_galera enable row level security;

-- Quantos looks a pessoa mandou nas últimas 24 h (para o limite diário)
create or replace function public.looks_hoje()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.looks_galera
  where user_id = (select auth.uid()) and criado_em > now() - interval '24 hours';
$$;
revoke all on function public.looks_hoje() from public;
grant execute on function public.looks_hoje() to authenticated;

drop policy if exists "aprovados para todos, os seus e admin" on public.looks_galera;
create policy "aprovados para todos, os seus e admin" on public.looks_galera for select
  using (status = 'aprovado' or user_id = (select auth.uid()) or (select public.e_admin()));

drop policy if exists "envia o proprio look" on public.looks_galera;
create policy "envia o proprio look" on public.looks_galera for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pendente' and motivo is null and moderado_em is null
    and foto like 'galera/' || (select auth.uid())::text || '/%'
    and not exists (select 1 from public.perfis p where p.user_id = (select auth.uid()) and p.bloqueado)
    and (select public.looks_hoje()) < 10
  );

drop policy if exists "admin modera" on public.looks_galera;
create policy "admin modera" on public.looks_galera for update to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

drop policy if exists "apaga o proprio ou admin" on public.looks_galera;
create policy "apaga o proprio ou admin" on public.looks_galera for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.e_admin()));

revoke all on public.looks_galera from anon, authenticated;
grant select on public.looks_galera to anon, authenticated;
grant insert (user_id, titulo, quem, pecas, foto) on public.looks_galera to authenticated;
grant update (status, motivo, moderado_em) on public.looks_galera to authenticated;
grant delete on public.looks_galera to authenticated;
grant all on public.looks_galera to service_role;
