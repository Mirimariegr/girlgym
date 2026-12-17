-- GirlGym 💖 — Prueba de los consentimientos (art. 7.1 RGPD).
-- Pégalo en Supabase → SQL Editor → Run. Es seguro ejecutarlo varias veces.
-- Una fila cada vez que una usuaria da o retira un permiso. Sin "on delete cascade" a propósito:
-- la prueba se guarda hasta 3 años después de borrar la cuenta (política de privacidad, punto 7).
create table if not exists public.consents (
  id          bigserial primary key,
  user_id     uuid not null default auth.uid(),
  kind        text not null check (kind in ('edad','terminos','emails','fundadora','salud','fotos','ia')),
  action      text not null check (action in ('concedido','retirado')),
  version     text not null,          -- p. ej. salud-es-v1
  lang        text not null check (lang in ('es','en','no')),
  created_at  timestamptz not null default now()
);
create index if not exists consents_user on public.consents (user_id, kind, created_at);

alter table public.consents enable row level security;
drop policy if exists "own consents read"   on public.consents;
drop policy if exists "own consents insert" on public.consents;
create policy "own consents read"   on public.consents for select to authenticated using (user_id = auth.uid());
create policy "own consents insert" on public.consents for insert to authenticated with check (user_id = auth.uid());
revoke update, delete on public.consents from anon, authenticated;
grant select, insert on public.consents to authenticated;
grant usage on sequence public.consents_id_seq to authenticated;

-- Último estado de cada permiso por usuaria (para ti: por ejemplo, a quién puedes mandar emails)
create or replace view public.consents_latest with (security_invoker = true) as
  select distinct on (user_id, kind) user_id, kind, action, version, lang, created_at
  from public.consents order by user_id, kind, created_at desc;

-- Borrado de cuentas inactivas: lo haremos con un aviso por email antes (cuando estén los emails).

notify pgrst, 'reload schema';
