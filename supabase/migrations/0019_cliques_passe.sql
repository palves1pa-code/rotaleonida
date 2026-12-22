-- De onde clicaram em "Liberar meu Passe": página, motivo da tela e região do preço.
-- Sem e-mail nem nome; user_id só quando já está logado (para cruzar com passes). Só o admin lê.
create table if not exists public.cliques_passe (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  pagina text not null check (char_length(pagina) between 1 and 200),
  motivo text check (char_length(motivo) <= 40),
  regiao text check (regiao in ('br', 'int')),
  logado boolean not null default false,
  apos_login boolean not null default false,
  user_id uuid default auth.uid() references auth.users (id) on delete set null
);
alter table public.cliques_passe enable row level security;

drop policy if exists "registra clique" on public.cliques_passe;
create policy "registra clique" on public.cliques_passe for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
drop policy if exists "admin le" on public.cliques_passe;
create policy "admin le" on public.cliques_passe for select to authenticated
  using ((select public.e_admin()));

grant insert on public.cliques_passe to anon, authenticated;
grant select on public.cliques_passe to authenticated;
