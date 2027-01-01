-- Tighten permissive RLS and reduce duplicate permissive policies per role/action.

-- admin_profiles
drop policy if exists "admin_profiles_select_own" on public.admin_profiles;
drop policy if exists "admin_profiles_admin_all" on public.admin_profiles;

create policy "admin_profiles_select_self_or_admin"
on public.admin_profiles
for select
to authenticated
using (
  (select auth.uid()) = id
  or exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "admin_profiles_admin_insert"
on public.admin_profiles
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "admin_profiles_admin_update"
on public.admin_profiles
for update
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

create policy "admin_profiles_admin_delete"
on public.admin_profiles
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- services
drop policy if exists "services_public_read_active" on public.services;
drop policy if exists "services_admin_all" on public.services;

create policy "services_public_read_active_anon"
on public.services
for select
to anon
using (is_active = true);

create policy "services_admin_select_all"
on public.services
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "services_admin_insert"
on public.services
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "services_admin_update"
on public.services
for update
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

create policy "services_admin_delete"
on public.services
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- staff
drop policy if exists "staff_public_read_active" on public.staff;
drop policy if exists "staff_admin_all" on public.staff;

create policy "staff_public_read_active_anon"
on public.staff
for select
to anon
using (is_active = true);

create policy "staff_admin_select_all"
on public.staff
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "staff_admin_insert"
on public.staff
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "staff_admin_update"
on public.staff
for update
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

create policy "staff_admin_delete"
on public.staff
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- availability
drop policy if exists "availability_public_read_active" on public.availability;
drop policy if exists "availability_admin_all" on public.availability;

create policy "availability_public_read_active_anon"
on public.availability
for select
to anon
using (is_active = true);

create policy "availability_admin_select_all"
on public.availability
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "availability_admin_insert"
on public.availability
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "availability_admin_update"
on public.availability
for update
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

create policy "availability_admin_delete"
on public.availability
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- customers
drop policy if exists "customers_public_insert" on public.customers;
drop policy if exists "customers_admin_all" on public.customers;

create policy "customers_public_insert_valid_or_admin"
on public.customers
for insert
to anon, authenticated
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
  or (
    length(btrim(full_name)) > 0
    and length(btrim(phone)) > 0
  )
);

create policy "customers_admin_select_all"
on public.customers
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "customers_admin_update"
on public.customers
for update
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

create policy "customers_admin_delete"
on public.customers
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

-- appointments
drop policy if exists "appointments_public_insert_pending" on public.appointments;
drop policy if exists "appointments_admin_all" on public.appointments;

create policy "appointments_public_insert_pending_or_admin"
on public.appointments
for insert
to anon, authenticated
with check (
  status = 'pending'
  or exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "appointments_admin_select_all"
on public.appointments
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "appointments_admin_update"
on public.appointments
for update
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

create policy "appointments_admin_delete"
on public.appointments
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);
