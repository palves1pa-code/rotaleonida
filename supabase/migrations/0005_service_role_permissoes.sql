-- Projetos novos do Supabase não dão às tabelas novas permissão para a chave secreta (service_role).
-- Sem isto o servidor não consegue gravar o Passe nem ler a tabela de admins.
-- Aplicada no projeto amyefdyqdvsmmgifqfob em 2026-12-03.
grant select, insert, update, delete on public.passes, public.pagamentos, public.admins, public.dados_usuario to service_role;
