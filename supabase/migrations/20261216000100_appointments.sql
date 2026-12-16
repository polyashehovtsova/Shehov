-- Initial schema. Client access stays closed until role policies are reviewed.
create table public.owners (
  id uuid primary key references auth.users(id),
  display_name text not null check (length(btrim(display_name)) between 1 and 100)
);

create table public.doctors (
  id uuid primary key references auth.users(id),
  display_name text not null check (length(btrim(display_name)) between 1 and 100),
  specialty text not null check (length(btrim(specialty)) between 1 and 100)
);

create table public.pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.owners(id),
  name text not null check (length(btrim(name)) between 1 and 24),
  species text not null check (length(btrim(species)) between 1 and 80)
);

create index pets_owner_idx on public.pets(owner_id);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id),
  doctor_id uuid not null references public.doctors(id),
  starts_at timestamptz not null check (isfinite(starts_at)),
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'cancelled')),
  conclusion text,
  recommendations text,
  constraint appointment_notes check (
    (status = 'completed' and coalesce(btrim(conclusion), '') <> ''
      and coalesce(btrim(recommendations), '') <> '')
    or (status <> 'completed' and conclusion is null and recommendations is null)
  )
);

create unique index appointments_doctor_slot on public.appointments(doctor_id, starts_at)
  where status <> 'cancelled';
create unique index appointments_pet_slot on public.appointments(pet_id, starts_at)
  where status <> 'cancelled';

alter table public.owners enable row level security;
alter table public.doctors enable row level security;
alter table public.pets enable row level security;
alter table public.appointments enable row level security;

revoke all on public.owners, public.doctors, public.pets, public.appointments from anon, authenticated;
