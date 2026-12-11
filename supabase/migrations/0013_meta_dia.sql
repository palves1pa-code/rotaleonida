-- "Meta de hoje": checklist da jogatina ({ dia, itens: [{ id, texto, ponto?, feito }] }), salva junto com o progresso
alter table public.dados_usuario add column if not exists meta_dia jsonb not null default '{}'::jsonb;
