-- Enable RLS on exposed tables
alter table public.admin_profiles enable row level security;
alter table public.customers enable row level security;
alter table public.staff enable row level security;
alter table public.services enable row level security;
alter table public.availability enable row level security;
alter table public.appointments enable row level security;
alter table public.payments enable row level security;

-- admin_profiles
create policy "admin_profiles_select_own"
on public.admin_profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "admin_profiles_admin_all"
on public.admin_profiles
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- services: public read-only of active items
create policy "services_public_read_active"
on public.services
for select
to anon, authenticated
using (is_active = true);

create policy "services_admin_all"
on public.services
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- staff: public read-only of active staff
create policy "staff_public_read_active"
on public.staff
for select
to anon, authenticated
using (is_active = true);

create policy "staff_admin_all"
on public.staff
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- availability: public read-only of active slots
create policy "availability_public_read_active"
on public.availability
for select
to anon, authenticated
using (is_active = true);

create policy "availability_admin_all"
on public.availability
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- customers: no public read, but allow public creation for booking flow
create policy "customers_public_insert"
on public.customers
for insert
to anon, authenticated
with check (true);

create policy "customers_admin_all"
on public.customers
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- appointments: no public reads, allow public creation only in pending state
create policy "appointments_public_insert_pending"
on public.appointments
for insert
to anon, authenticated
with check (status = 'pending');

create policy "appointments_admin_all"
on public.appointments
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- payments: admin-only
create policy "payments_admin_all"
on public.payments
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);
