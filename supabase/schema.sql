-- Packages table (service pricing)
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  tier text not null,
  name text not null,
  description text not null,
  price integer not null check (price >= 0),
  duration text not null,
  features text[] not null default '{}',
  is_popular boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Bookings table (matches app insert columns)
create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  customer_name text not null,
  phone text not null,
  car_model text not null,
  service_id text not null,
  appointment_date date not null,
  appointment_time time not null,
  notes text,
  status text default 'pending',
  created_at timestamptz not null default now()
);

alter table public.packages enable row level security;
alter table public.bookings enable row level security;

create policy "Allow anonymous read packages"
on public.packages for select to anon using (true);

create policy "Allow anonymous insert bookings"
on public.bookings for insert to anon with check (true);

create policy "Allow anonymous read bookings"
on public.bookings for select to anon using (true);

-- Seed packages (service_id in bookings should match slug)
insert into public.packages (slug, tier, name, description, price, duration, features, is_popular, sort_order)
values
  ('basic', 'Basic', 'Basic Wash', 'Essential exterior clean for everyday drivers.', 499, '30 mins',
   array['Exterior hand wash', 'Tire shine', 'Quick dry finish', 'Window wipe-down'], false, 1),
  ('standard', 'Standard', 'Standard Care', 'Balanced interior and exterior refresh.', 999, '60 mins',
   array['Everything in Basic', 'Interior vacuum', 'Dashboard wipe', 'Air freshener'], true, 2),
  ('premium', 'Premium', 'Premium Detailing', 'Full-service detailing for a showroom finish.', 1999, '120 mins',
   array['Everything in Standard', 'Clay bar', 'Machine polish', 'Wax coat'], false, 3)
on conflict (slug) do nothing;
