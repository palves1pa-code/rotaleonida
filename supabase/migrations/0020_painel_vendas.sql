-- Painel "Comece por aqui": números públicos (só totais), janela para reabrir o teste do Passe
-- uma vez para quem já usou (perto de lançamentos e atualizações).

-- Totais para a comprovação social e a ordem dos motivos do Passe (nada por pessoa, só contagens)
create or replace function public.numeros_publicos()
returns jsonb
language sql
security definer
set search_path = ''
stable
as $$
  select jsonb_build_object(
    'contas', (select count(*) from auth.users),
    'contas_semana', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'achados', (select coalesce(sum(cardinality(achados)), 0) from public.dados_usuario),
    'motivos', coalesce((
      select jsonb_object_agg(motivo, n) from (
        select motivo, count(*) as n from public.cliques_passe
        where motivo is not null and criado_em > now() - interval '30 days'
        group by motivo
      ) m
    ), '{}'::jsonb)
  );
$$;
revoke all on function public.numeros_publicos() from public;
grant execute on function public.numeros_publicos() to anon, authenticated;

-- Janelas em que o teste pode ser reaberto (o admin cria uma perto de cada lançamento/atualização)
create table if not exists public.janelas_teste (
  id bigint generated always as identity primary key,
  nome text not null check (char_length(nome) between 1 and 80),
  inicio timestamptz not null,
  fim timestamptz not null check (fim > inicio)
);
alter table public.janelas_teste enable row level security;
drop policy if exists "janelas: admin" on public.janelas_teste;
create policy "janelas: admin" on public.janelas_teste for all to authenticated using (public.e_admin()) with check (public.e_admin());

alter table public.testes_passe add column if not exists reaberto_em timestamptz;

-- Janela aberta agora e se esta conta ainda pode reabrir o teste nela
create or replace function public.janela_teste()
returns jsonb
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  j record;
  uid uuid := auth.uid();
  t record;
begin
  select * into j from public.janelas_teste where now() between inicio and fim order by fim limit 1;
  if j is null then
    return null;
  end if;
  if uid is not null then
    select * into t from public.testes_passe where user_id = uid;
  end if;
  return jsonb_build_object(
    'nome', j.nome,
    'fim', j.fim,
    'pode', uid is not null and (t is null or t.reaberto_em is null or t.reaberto_em < j.inicio) and (t is null or t.inicio < j.inicio)
  );
end;
$$;
revoke all on function public.janela_teste() from public;
grant execute on function public.janela_teste() to anon, authenticated;

-- Reabre o teste (uma vez por janela) para quem já usou o teste ou o período liberado
create or replace function public.reabrir_teste_passe()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  j record;
  t record;
begin
  if uid is null then
    raise exception 'login necessário';
  end if;
  select * into j from public.janelas_teste where now() between inicio and fim order by fim limit 1;
  if j is null then
    raise exception 'sem_janela';
  end if;
  select * into t from public.testes_passe where user_id = uid;
  if t is not null and (t.inicio >= j.inicio or (t.reaberto_em is not null and t.reaberto_em >= j.inicio)) then
    return t.inicio;
  end if;
  insert into public.testes_passe (user_id, inicio, reaberto_em) values (uid, now(), now())
  on conflict (user_id) do update set inicio = now(), reaberto_em = now();
  return now();
end;
$$;
revoke all on function public.reabrir_teste_passe() from public;
grant execute on function public.reabrir_teste_passe() to authenticated;
