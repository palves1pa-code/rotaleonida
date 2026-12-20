-- Enquete para quem está logado: console, o que faria pagar o Passe e o que mais quer ver.
-- Cada pessoa tem uma resposta por enquete (pode completar aos poucos). Só o admin lê todas.
create table if not exists public.enquete_respostas (
  usuario uuid not null default auth.uid() references auth.users (id) on delete cascade,
  enquete text not null check (char_length(enquete) between 1 and 40),
  console text check (console in ('ps', 'xbox', 'pc', 'nao_joga')),
  pagaria text[] not null default '{}' check (cardinality(pagaria) <= 8),
  quer text check (char_length(quer) <= 40),
  outro text check (char_length(outro) <= 280),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  primary key (usuario, enquete)
);
alter table public.enquete_respostas enable row level security;

drop policy if exists "le a propria ou admin" on public.enquete_respostas;
create policy "le a propria ou admin" on public.enquete_respostas for select to authenticated
  using (usuario = (select auth.uid()) or (select public.e_admin()));
drop policy if exists "responde a propria" on public.enquete_respostas;
create policy "responde a propria" on public.enquete_respostas for insert to authenticated
  with check (usuario = (select auth.uid()));
drop policy if exists "atualiza a propria" on public.enquete_respostas;
create policy "atualiza a propria" on public.enquete_respostas for update to authenticated
  using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));

grant select, insert, update on public.enquete_respostas to authenticated;
