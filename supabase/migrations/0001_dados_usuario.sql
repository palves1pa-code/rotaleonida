-- Rota Leonida: progresso de cada jogador (uma linha por usuário).
-- Aplicada no projeto amyefdyqdvsmmgifqfob em 2026-12-02 (não precisa rodar de novo).

create table if not exists public.dados_usuario (
  user_id uuid primary key references auth.users (id) on delete cascade,
  achados text[] not null default '{}',      -- pontos achados e missões concluídas
  favoritos text[] not null default '{}',
  pinos jsonb not null default '[]'::jsonb,   -- pinos próprios (inclui os do Arsenal)
  arsenais jsonb not null default '[]'::jsonb,
  capitulo smallint,                          -- anti-spoiler
  atualizado_em timestamptz not null default now()
);

alter table public.dados_usuario enable row level security;

-- Cada pessoa só enxerga e altera a própria linha
create policy "ler os próprios dados" on public.dados_usuario
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "criar os próprios dados" on public.dados_usuario
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "alterar os próprios dados" on public.dados_usuario
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apagar os próprios dados" on public.dados_usuario
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Limites de tamanho para evitar abuso
alter table public.dados_usuario
  add constraint achados_tamanho check (cardinality(achados) <= 20000),
  add constraint favoritos_tamanho check (cardinality(favoritos) <= 5000),
  add constraint pinos_tamanho check (jsonb_array_length(pinos) <= 2000),
  add constraint arsenais_tamanho check (jsonb_array_length(arsenais) <= 100);

-- Visitantes sem login não acessam a tabela
revoke all on public.dados_usuario from anon;
