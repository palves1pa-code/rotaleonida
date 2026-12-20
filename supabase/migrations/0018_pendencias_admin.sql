-- Contagem do que espera moderação, para o aviso do admin. Só números; quem não é admin recebe null.
create or replace function public.admin_pendencias()
returns json
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.e_admin() then
    return null;
  end if;
  return json_build_object(
    'sugestoes', (select count(*) from public.sugestoes where status = 'pendente'),
    'looks', (select count(*) from public.looks_galera where status = 'pendente'),
    'flagra', (select count(*) from public.posts where status = 'pendente'),
    'denuncias', (select count(*) from public.denuncias)
  );
end;
$$;
revoke all on function public.admin_pendencias() from public, anon;
grant execute on function public.admin_pendencias() to authenticated;
