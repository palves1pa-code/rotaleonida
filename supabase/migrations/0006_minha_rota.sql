-- "Minha rota": locais que o jogador escolheu para visitar (recurso do Passe)
alter table public.dados_usuario add column if not exists minha_rota text[] not null default '{}'::text[];
