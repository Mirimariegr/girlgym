-- GirlGym 💖 — Seguir a la fundadora pasa a ser OPCIONAL.
-- Pégalo en Supabase → SQL Editor → Run. Es seguro ejecutarlo varias veces.
-- Las socias que ya estaban conectadas siguen conectadas (pueden dejar de seguirte cuando quieran).

-- Seguir a la fundadora es OPCIONAL: la socia lo elige al registrarse (casilla) y la app llama a follow_founder().
drop trigger if exists on_profile_friend_founder on public.friend_profiles;
drop function if exists public.trg_friend_with_founder();

create or replace function public.follow_founder() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  perform public.friend_with_founder(auth.uid());
end $$;
revoke all on function public.follow_founder() from public, anon;
grant execute on function public.follow_founder() to authenticated;

notify pgrst, 'reload schema';
