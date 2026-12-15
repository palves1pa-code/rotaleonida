-- Rota Leonida: teste grátis passa a ser de 24 horas (a duração fica no app, lib/passe.ts TESTE_MS).
-- Contas criadas até o fim do Passe liberado (15/12/2026 23:59, Brasília) já aproveitaram o Passe grátis
-- e não ganham o teste: a função recusa com 'teste_indisponivel'.

create or replace function public.iniciar_teste_passe()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  criado timestamptz;
  quando timestamptz;
begin
  if uid is null then
    raise exception 'login necessário';
  end if;
  select inicio into quando from public.testes_passe where user_id = uid;
  if quando is not null then
    return quando;
  end if;
  select created_at into criado from auth.users where id = uid;
  if criado <= timestamptz '2026-12-15 23:59:59-03' then
    raise exception 'teste_indisponivel';
  end if;
  insert into public.testes_passe (user_id) values (uid) on conflict (user_id) do nothing;
  select inicio into quando from public.testes_passe where user_id = uid;
  return quando;
end;
$$;

revoke all on function public.iniciar_teste_passe() from public, anon;
grant execute on function public.iniciar_teste_passe() to authenticated;
