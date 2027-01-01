-- Data API access grants for public schema tables used by the MVP.
-- RLS still controls which rows can be read/modified.

grant usage on schema public to anon, authenticated;

grant select on public.services to anon, authenticated;
grant select on public.staff to anon, authenticated;
grant select on public.availability to anon, authenticated;

grant execute on function public.create_appointment(
  uuid,
  uuid,
  timestamptz,
  text,
  text,
  text,
  text
) to anon, authenticated;
