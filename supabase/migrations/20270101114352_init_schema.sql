-- extensiones útiles
create extension if not exists pgcrypto;
create extension if not exists btree_gist;

-- enums
create type public.appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed', 'no_show');
create type public.payment_status as enum ('pending', 'paid', 'failed', 'refunded');
create type public.payment_method as enum ('stripe', 'cash', 'card', 'transfer');

-- admins (perfil de auth.users)
create table public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

-- clientes
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  unique (phone)
);

-- profesionales
create table public.staff (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text,
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- servicios
create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_minutes integer not null check (duration_minutes > 0),
  price_cents integer not null check (price_cents >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- disponibilidad semanal
create table public.availability (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6), -- 0 domingo
  start_time time not null,
  end_time time not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (start_time < end_time)
);

-- citas
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  staff_id uuid not null references public.staff(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.appointment_status not null default 'pending',
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  notes text,
  created_at timestamptz not null default now(),
  check (starts_at < ends_at)
);

-- pagos
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments(id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'EUR',
  status public.payment_status not null default 'pending',
  method public.payment_method,
  stripe_payment_intent_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- índices
create index idx_availability_staff_day on public.availability(staff_id, day_of_week) where is_active = true;
create index idx_appointments_staff_starts_at on public.appointments(staff_id, starts_at);
create index idx_appointments_customer on public.appointments(customer_id);
create index idx_appointments_status on public.appointments(status);
create index idx_payments_appointment on public.payments(appointment_id);
create unique index uq_payments_stripe_pi on public.payments(stripe_payment_intent_id) where stripe_payment_intent_id is not null;

-- evita doble reserva solapada por profesional (excepto canceladas)
alter table public.appointments
  add constraint appointments_no_overlap_per_staff
  exclude using gist (
    staff_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  )
  where (status <> 'cancelled');