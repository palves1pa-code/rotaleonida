-- Rota Leonida: Flagra, a rede de prints do jogo.
-- Usa o mesmo perfil (@usuario) dos Looks da galera. Posts passam por aprovação antes de aparecer;
-- curtidas, comentários e seguidores valem na hora (comentário pode ser denunciado e apagado pelo admin).

-- ---------- perfis: bio editável pelo dono ----------
alter table public.perfis add column if not exists bio text check (char_length(bio) <= 160);

drop policy if exists "edita o proprio perfil" on public.perfis;
create policy "edita o proprio perfil" on public.perfis for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Só admin muda "bloqueado" (as duas políticas de update somam permissões; este gatilho fecha a brecha)
create or replace function public.perfis_guarda()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.bloqueado is distinct from old.bloqueado and not public.e_admin() then
    raise exception 'sem permissão';
  end if;
  if new.usuario is distinct from old.usuario or new.user_id is distinct from old.user_id then
    raise exception 'não pode trocar o usuário';
  end if;
  return new;
end;
$$;
revoke all on function public.perfis_guarda() from public, anon, authenticated;
drop trigger if exists perfis_guarda on public.perfis;
create trigger perfis_guarda before update on public.perfis for each row execute function public.perfis_guarda();

grant update (bloqueado, bio) on public.perfis to authenticated;

-- Perfil bloqueado? (usado nas políticas)
create or replace function public.estou_bloqueado()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select bloqueado from public.perfis where user_id = (select auth.uid())), true);
$$;
revoke all on function public.estou_bloqueado() from public;
grant execute on function public.estou_bloqueado() to authenticated;

-- ---------- posts ----------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.perfis (user_id) on delete cascade,
  foto text not null check (foto ~ '^flagra/[0-9a-f-]{36}/[0-9a-f-]{36}\.(webp|jpg)$'),
  legenda text check (char_length(legenda) <= 500),
  status text not null default 'pendente' check (status in ('pendente', 'aprovado', 'recusado')),
  motivo text check (char_length(motivo) <= 300),
  curtidas integer not null default 0,
  comentarios integer not null default 0,
  criado_em timestamptz not null default now(),
  moderado_em timestamptz
);
create index if not exists posts_status_criado on public.posts (status, criado_em desc);
create index if not exists posts_user on public.posts (user_id, criado_em desc);
alter table public.posts enable row level security;

create or replace function public.posts_hoje()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.posts
  where user_id = (select auth.uid()) and criado_em > now() - interval '24 hours';
$$;
revoke all on function public.posts_hoje() from public;
grant execute on function public.posts_hoje() to authenticated;

drop policy if exists "posts aprovados, os seus e admin" on public.posts;
create policy "posts aprovados, os seus e admin" on public.posts for select
  using (status = 'aprovado' or user_id = (select auth.uid()) or (select public.e_admin()));

drop policy if exists "publica o proprio post" on public.posts;
create policy "publica o proprio post" on public.posts for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pendente' and motivo is null and moderado_em is null
    and foto like 'flagra/' || (select auth.uid())::text || '/%'
    and not (select public.estou_bloqueado())
    and (select public.posts_hoje()) < 10
  );

drop policy if exists "admin modera posts" on public.posts;
create policy "admin modera posts" on public.posts for update to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

drop policy if exists "apaga o proprio post ou admin" on public.posts;
create policy "apaga o proprio post ou admin" on public.posts for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.e_admin()));

revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert (user_id, foto, legenda) on public.posts to authenticated;
grant update (status, motivo, moderado_em) on public.posts to authenticated;
grant delete on public.posts to authenticated;
grant all on public.posts to service_role;

-- ---------- seguidores ----------
create table if not exists public.seguidores (
  seguidor uuid not null references public.perfis (user_id) on delete cascade,
  seguido uuid not null references public.perfis (user_id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (seguidor, seguido),
  check (seguidor <> seguido)
);
create index if not exists seguidores_seguido on public.seguidores (seguido, criado_em desc);
alter table public.seguidores enable row level security;

drop policy if exists "seguidores visiveis" on public.seguidores;
create policy "seguidores visiveis" on public.seguidores for select using (true);
drop policy if exists "segue em nome proprio" on public.seguidores;
create policy "segue em nome proprio" on public.seguidores for insert to authenticated
  with check (seguidor = (select auth.uid()) and not (select public.estou_bloqueado()));
drop policy if exists "deixa de seguir" on public.seguidores;
create policy "deixa de seguir" on public.seguidores for delete to authenticated
  using (seguidor = (select auth.uid()));

revoke all on public.seguidores from anon, authenticated;
grant select on public.seguidores to anon, authenticated;
grant insert (seguidor, seguido) on public.seguidores to authenticated;
grant delete on public.seguidores to authenticated;
grant all on public.seguidores to service_role;

-- ---------- curtidas ----------
create table if not exists public.curtidas (
  user_id uuid not null references public.perfis (user_id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (user_id, post_id)
);
create index if not exists curtidas_post on public.curtidas (post_id);
alter table public.curtidas enable row level security;

drop policy if exists "ve as proprias curtidas" on public.curtidas;
create policy "ve as proprias curtidas" on public.curtidas for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "curte em nome proprio" on public.curtidas;
create policy "curte em nome proprio" on public.curtidas for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_id and p.status = 'aprovado')
  );
drop policy if exists "descurte" on public.curtidas;
create policy "descurte" on public.curtidas for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.curtidas from anon, authenticated;
grant select on public.curtidas to authenticated;
grant insert (user_id, post_id) on public.curtidas to authenticated;
grant delete on public.curtidas to authenticated;
grant all on public.curtidas to service_role;

-- ---------- comentários ----------
create table if not exists public.comentarios (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.perfis (user_id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 300),
  criado_em timestamptz not null default now()
);
create index if not exists comentarios_post on public.comentarios (post_id, criado_em);
create index if not exists comentarios_user on public.comentarios (user_id, criado_em desc);
alter table public.comentarios enable row level security;

create or replace function public.comentarios_hoje()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.comentarios
  where user_id = (select auth.uid()) and criado_em > now() - interval '24 hours';
$$;
revoke all on function public.comentarios_hoje() from public;
grant execute on function public.comentarios_hoje() to authenticated;

drop policy if exists "comentarios de posts visiveis" on public.comentarios;
create policy "comentarios de posts visiveis" on public.comentarios for select
  using (exists (select 1 from public.posts p where p.id = post_id));
drop policy if exists "comenta em nome proprio" on public.comentarios;
create policy "comenta em nome proprio" on public.comentarios for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and not (select public.estou_bloqueado())
    and (select public.comentarios_hoje()) < 100
    and exists (select 1 from public.posts p where p.id = post_id and p.status = 'aprovado')
  );
drop policy if exists "apaga comentario: autor, dono do post ou admin" on public.comentarios;
create policy "apaga comentario: autor, dono do post ou admin" on public.comentarios for delete to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.e_admin())
    or exists (select 1 from public.posts p where p.id = post_id and p.user_id = (select auth.uid()))
  );

revoke all on public.comentarios from anon, authenticated;
grant select on public.comentarios to anon, authenticated;
grant insert (post_id, user_id, texto) on public.comentarios to authenticated;
grant delete on public.comentarios to authenticated;
grant all on public.comentarios to service_role;

-- ---------- contadores (só os gatilhos mexem) ----------
create or replace function public.posts_contar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  d integer := case when tg_op = 'INSERT' then 1 else -1 end;
  pid uuid := case when tg_op = 'INSERT' then new.post_id else old.post_id end;
begin
  if tg_table_name = 'curtidas' then
    update public.posts set curtidas = greatest(curtidas + d, 0) where id = pid;
  else
    update public.posts set comentarios = greatest(comentarios + d, 0) where id = pid;
  end if;
  return null;
end;
$$;
revoke all on function public.posts_contar() from public, anon, authenticated;
drop trigger if exists curtidas_contar on public.curtidas;
create trigger curtidas_contar after insert or delete on public.curtidas for each row execute function public.posts_contar();
drop trigger if exists comentarios_contar on public.comentarios;
create trigger comentarios_contar after insert or delete on public.comentarios for each row execute function public.posts_contar();

-- ---------- denúncias ----------
create table if not exists public.denuncias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('post', 'comentario', 'perfil')),
  alvo uuid not null,
  motivo text check (char_length(motivo) <= 300),
  criado_em timestamptz not null default now(),
  unique (user_id, tipo, alvo)
);
alter table public.denuncias enable row level security;

drop policy if exists "denuncia em nome proprio" on public.denuncias;
create policy "denuncia em nome proprio" on public.denuncias for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "admin ve denuncias" on public.denuncias;
create policy "admin ve denuncias" on public.denuncias for select to authenticated
  using ((select public.e_admin()));
drop policy if exists "admin resolve denuncias" on public.denuncias;
create policy "admin resolve denuncias" on public.denuncias for delete to authenticated
  using ((select public.e_admin()));

revoke all on public.denuncias from anon, authenticated;
grant select, delete on public.denuncias to authenticated;
grant insert (user_id, tipo, alvo, motivo) on public.denuncias to authenticated;
grant all on public.denuncias to service_role;

-- ---------- notificações (calculadas, sem tabela) ----------
-- Curtidas e comentários nos meus posts, novos seguidores e o resultado da análise dos meus posts.
create or replace function public.minhas_notificacoes(limite integer default 40)
returns table (tipo text, usuario text, post_id uuid, texto text, criado_em timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select * from (
    select 'curtida'::text, pf.usuario, c.post_id, null::text, c.criado_em
      from public.curtidas c
      join public.posts p on p.id = c.post_id
      join public.perfis pf on pf.user_id = c.user_id
      where p.user_id = (select auth.uid()) and c.user_id <> (select auth.uid())
    union all
    select 'comentario', pf.usuario, c.post_id, left(c.texto, 120), c.criado_em
      from public.comentarios c
      join public.posts p on p.id = c.post_id
      join public.perfis pf on pf.user_id = c.user_id
      where p.user_id = (select auth.uid()) and c.user_id <> (select auth.uid())
    union all
    select 'seguidor', pf.usuario, null, null, s.criado_em
      from public.seguidores s
      join public.perfis pf on pf.user_id = s.seguidor
      where s.seguido = (select auth.uid())
    union all
    select p.status, null, p.id, p.motivo, p.moderado_em
      from public.posts p
      where p.user_id = (select auth.uid()) and p.status <> 'pendente' and p.moderado_em is not null
  ) n
  order by 5 desc
  limit least(greatest(limite, 1), 100);
$$;
revoke all on function public.minhas_notificacoes(integer) from public;
grant execute on function public.minhas_notificacoes(integer) to authenticated;
