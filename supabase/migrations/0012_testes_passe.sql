-- Rota Leonida: teste grátis do Passe por 2 horas, uma vez por conta.
-- O início é gravado pelo servidor (now()), pela função iniciar_teste_passe(); o usuário só lê a própria linha.

create table if not exists public.testes_passe (
  user_id uuid primary key references auth.users (id) on delete cascade,
  inicio timestamptz not null default now()
);

alter table public.testes_passe enable row level security;

drop policy if exists "le o proprio teste" on public.testes_passe;
create policy "le o proprio teste" on public.testes_passe
  for select to authenticated using ((select auth.uid()) = user_id);

grant select on public.testes_passe to authenticated;
grant all on public.testes_passe to service_role;

-- Começa o teste (se ainda não começou) e devolve o início. Chamar de novo não reinicia.
create or replace function public.iniciar_teste_passe()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  quando timestamptz;
begin
  if uid is null then
    raise exception 'login necessário';
  end if;
  insert into public.testes_passe (user_id) values (uid) on conflict (user_id) do nothing;
  select inicio into quando from public.testes_passe where user_id = uid;
  return quando;
end;
$$;

revoke all on function public.iniciar_teste_passe() from public, anon;
grant execute on function public.iniciar_teste_passe() to authenticated;
