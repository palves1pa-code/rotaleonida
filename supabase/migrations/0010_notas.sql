-- Notas pessoais por local ({ "<id do ponto>": "texto" }), salvas junto com o progresso
alter table public.dados_usuario add column if not exists notas jsonb not null default '{}'::jsonb;
