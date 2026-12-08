-- Data em que cada item foi marcado ({ "<id>": epoch ms }), para o histórico "Últimos achados"
alter table public.dados_usuario add column if not exists achados_em jsonb not null default '{}'::jsonb;
