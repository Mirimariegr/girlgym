-- GirlGym 💖 — Suscripciones con Stripe. Ejecuta antes ai-limits.sql.
-- Pégalo en Supabase → SQL Editor → Run. Es seguro ejecutarlo varias veces.
alter table public.user_plans add column if not exists stripe_customer text;
alter table public.user_plans add column if not exists stripe_subscription text;
create index if not exists user_plans_stripe_customer on public.user_plans (stripe_customer);
-- Solo el servidor (webhook con service role) escribe aquí; las usuarias solo leen su plan.

-- Plan gratis: Glow (coach) es solo Premium y prueba
update public.plans set monthly_ai_usd = 0, daily_messages = 0 where id = 'free';
-- Premium: 2,99 €/mes · 19,99 €/año (los precios reales se ponen en Stripe)
notify pgrst, 'reload schema';
