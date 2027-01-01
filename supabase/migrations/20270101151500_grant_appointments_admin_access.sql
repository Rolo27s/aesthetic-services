-- Allow authenticated users to access appointments through Data API.
-- RLS still enforces that only admins can read/update rows.

grant select, update on public.appointments to authenticated;
