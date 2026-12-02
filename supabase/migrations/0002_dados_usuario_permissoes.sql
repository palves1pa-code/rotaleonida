-- Projetos novos do Supabase não liberam tabelas novas para a API automaticamente.
-- O usuário logado precisa destas permissões; a RLS continua limitando à própria linha.
-- Aplicada no projeto amyefdyqdvsmmgifqfob em 2026-12-02.
grant select, insert, update, delete on public.dados_usuario to authenticated;
