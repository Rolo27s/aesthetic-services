-- Backend-safe booking flow:
-- 1) Public users must create bookings through RPC
-- 2) Direct INSERT on customers/appointments reserved for admins
-- 3) RPC validates staff, service, availability window and overlap

-- Tighten direct insert access (public booking must use RPC)
drop policy if exists "customers_public_insert_valid_or_admin" on public.customers;
drop policy if exists "appointments_public_insert_pending_or_admin" on public.appointments;

create policy "customers_admin_insert_only"
on public.customers
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create policy "appointments_admin_insert_only"
on public.appointments
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
  )
);

create or replace function public.create_appointment(
  p_staff_id uuid,
  p_service_id uuid,
  p_starts_at timestamptz,
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text default null,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_customer_id uuid;
  v_appointment_id uuid;
  v_duration_minutes integer;
  v_ends_at timestamptz;
  v_local_day smallint;
  v_local_start time;
  v_local_end time;
  v_has_availability boolean;
begin
  if length(btrim(coalesce(p_customer_name, ''))) = 0 then
    raise exception 'customer_name is required';
  end if;

  if length(btrim(coalesce(p_customer_phone, ''))) = 0 then
    raise exception 'customer_phone is required';
  end if;

  if p_starts_at < now() then
    raise exception 'start time must be in the future';
  end if;

  select s.duration_minutes
  into v_duration_minutes
  from public.services s
  where s.id = p_service_id
    and s.is_active = true;

  if v_duration_minutes is null then
    raise exception 'service not found or inactive';
  end if;

  if not exists (
    select 1
    from public.staff st
    where st.id = p_staff_id
      and st.is_active = true
  ) then
    raise exception 'staff not found or inactive';
  end if;

  v_ends_at := p_starts_at + make_interval(mins => v_duration_minutes);

  v_local_day := extract(dow from p_starts_at at time zone 'Europe/Madrid')::smallint;
  v_local_start := (p_starts_at at time zone 'Europe/Madrid')::time;
  v_local_end := (v_ends_at at time zone 'Europe/Madrid')::time;

  select exists (
    select 1
    from public.availability a
    where a.staff_id = p_staff_id
      and a.is_active = true
      and a.day_of_week = v_local_day
      and a.start_time <= v_local_start
      and a.end_time >= v_local_end
  )
  into v_has_availability;

  if not v_has_availability then
    raise exception 'selected slot is outside staff availability';
  end if;

  insert into public.customers (full_name, phone, email, notes)
  values (
    btrim(p_customer_name),
    btrim(p_customer_phone),
    nullif(btrim(coalesce(p_customer_email, '')), ''),
    nullif(btrim(coalesce(p_notes, '')), '')
  )
  on conflict (phone) do update
  set
    full_name = excluded.full_name,
    email = coalesce(excluded.email, public.customers.email),
    notes = coalesce(excluded.notes, public.customers.notes)
  returning id into v_customer_id;

  insert into public.appointments (
    customer_id,
    staff_id,
    service_id,
    starts_at,
    ends_at,
    status,
    customer_name,
    customer_phone,
    customer_email,
    notes
  )
  values (
    v_customer_id,
    p_staff_id,
    p_service_id,
    p_starts_at,
    v_ends_at,
    'pending',
    btrim(p_customer_name),
    btrim(p_customer_phone),
    nullif(btrim(coalesce(p_customer_email, '')), ''),
    nullif(btrim(coalesce(p_notes, '')), '')
  )
  returning id into v_appointment_id;

  return v_appointment_id;
exception
  when exclusion_violation then
    raise exception 'selected slot is no longer available';
end;
$$;

revoke all on function public.create_appointment(
  uuid,
  uuid,
  timestamptz,
  text,
  text,
  text,
  text
) from public;

grant execute on function public.create_appointment(
  uuid,
  uuid,
  timestamptz,
  text,
  text,
  text,
  text
) to anon, authenticated;
