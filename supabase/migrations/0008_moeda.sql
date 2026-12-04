-- Pagamentos em mais de uma moeda: BRL (Mercado Pago, Brasil) e USD (Stripe, exterior)
alter table public.pagamentos add column if not exists moeda text not null default 'BRL';
alter table public.passes add column if not exists moeda text not null default 'BRL';
