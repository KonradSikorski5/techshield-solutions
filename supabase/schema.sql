-- TechShield Solutions database schema (PostgreSQL / Supabase)
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Then run seed.sql to load the services.

-- ---------- Tables ----------
create table if not exists public.services (
  id            bigint generated always as identity primary key,
  slug          text unique not null,
  name          text not null,
  category      text not null,
  icon          text not null default 'shield',
  short_desc    text not null,
  description   text not null,
  keywords      text not null default '',
  price_cents   integer not null check (price_cents > 0),
  billing       text not null default 'one_time' check (billing in ('one_time','monthly')),
  duration_min  integer not null default 60,
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

create table if not exists public.customers (
  id          uuid primary key default gen_random_uuid(),
  first_name  text not null,
  last_name   text not null,
  email       text unique not null,
  user_id     uuid unique references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
alter table public.customers add column if not exists user_id uuid unique references auth.users(id) on delete set null;

create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  order_number      text unique not null default ('TS-' || upper(substr(md5(random()::text), 1, 8))),
  customer_id       uuid not null references public.customers(id),
  paypal_order_id   text unique not null,
  status            text not null default 'paid',
  total_cents       integer not null,
  appointment_date  date not null,
  appointment_time  text not null,
  session_type      text not null,
  device_notes      text,
  created_at        timestamptz not null default now()
);

create table if not exists public.order_items (
  id                bigint generated always as identity primary key,
  order_id          uuid not null references public.orders(id) on delete cascade,
  service_id        bigint not null references public.services(id),
  quantity          integer not null check (quantity between 1 and 10),
  unit_price_cents  integer not null
);

-- ---------- Row Level Security ----------
-- The public (anon) key can only READ active services.
-- Customers, orders and order items can't be read or written directly;
-- they are only created through the place_order() function below.
alter table public.services    enable row level security;
alter table public.customers   enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Public can read active services" on public.services;
create policy "Public can read active services"
  on public.services for select
  using (active = true);

-- ---------- Server-side pricing ----------
-- Prices are always computed in the database, so a customer can't change
-- the price in their browser before paying.
create or replace function public.quote_order(p_items jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_total integer := 0;
  v_item  jsonb;
  v_svc   public.services%rowtype;
  v_qty   integer;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;
  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_svc from public.services
      where slug = v_item->>'slug' and active = true;
    if not found then
      raise exception 'Unknown service: %', v_item->>'slug';
    end if;
    v_qty := greatest(1, least(10, coalesce((v_item->>'qty')::int, 1)));
    if v_svc.billing = 'monthly' then v_qty := 1; end if;
    v_total := v_total + v_svc.price_cents * v_qty;
  end loop;
  return jsonb_build_object('total_cents', v_total);
end;
$$;

-- Records a paid order: saves/updates the customer, the order and its items.
create or replace function public.place_order(
  p_first_name text,
  p_last_name text,
  p_email text,
  p_items jsonb,
  p_appointment_date date,
  p_appointment_time text,
  p_session_type text,
  p_device_notes text,
  p_paypal_order_id text,
  p_paid_cents integer
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_total integer;
  v_customer uuid;
  v_order public.orders%rowtype;
  v_item jsonb;
  v_svc public.services%rowtype;
  v_qty integer;
begin
  if coalesce(trim(p_first_name), '') = '' or coalesce(trim(p_last_name), '') = '' then
    raise exception 'Name is required';
  end if;
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'A valid email is required';
  end if;
  if p_appointment_date < current_date then
    raise exception 'Appointment date must be in the future';
  end if;
  if coalesce(p_paypal_order_id, '') = '' then
    raise exception 'Missing PayPal order id';
  end if;

  v_total := (public.quote_order(p_items)->>'total_cents')::int;
  if p_paid_cents <> v_total then
    raise exception 'Paid amount does not match order total';
  end if;

  insert into public.customers (first_name, last_name, email)
  values (trim(p_first_name), trim(p_last_name), lower(trim(p_email)))
  on conflict (email) do update
    set first_name = excluded.first_name, last_name = excluded.last_name
  returning id into v_customer;

  -- link the order to the signed-in customer account, if the buyer is logged in
  -- with the same email address
  if auth.uid() is not null and lower(coalesce(auth.jwt()->>'email','')) = lower(trim(p_email)) then
    update public.customers set user_id = auth.uid() where id = v_customer and user_id is null;
  end if;

  insert into public.orders (customer_id, paypal_order_id, total_cents,
    appointment_date, appointment_time, session_type, device_notes)
  values (v_customer, p_paypal_order_id, v_total,
    p_appointment_date, p_appointment_time, p_session_type, left(p_device_notes, 500))
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_svc from public.services where slug = v_item->>'slug';
    v_qty := greatest(1, least(10, coalesce((v_item->>'qty')::int, 1)));
    if v_svc.billing = 'monthly' then v_qty := 1; end if;
    insert into public.order_items (order_id, service_id, quantity, unit_price_cents)
    values (v_order.id, v_svc.id, v_qty, v_svc.price_cents);
  end loop;

  return jsonb_build_object('order_number', v_order.order_number, 'total_cents', v_total);
end;
$$;

revoke all on function public.quote_order(jsonb) from public;
revoke all on function public.place_order(text, text, text, jsonb, date, text, text, text, text, integer) from public;
grant execute on function public.quote_order(jsonb) to anon, authenticated;
grant execute on function public.place_order(text, text, text, jsonb, date, text, text, text, text, integer) to anon, authenticated;

-- Signed-in customers can see their own appointments (matched by account or verified email).
create or replace function public.my_orders()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(row_to_json(t) order by t.created_at desc), '[]'::jsonb) from (
    select o.order_number, o.created_at, o.appointment_date, o.appointment_time, o.session_type,
           o.total_cents, o.status,
           (select string_agg(s.name || case when oi.quantity > 1 then ' x' || oi.quantity else '' end, ', ')
              from public.order_items oi join public.services s on s.id = oi.service_id
             where oi.order_id = o.id) as services
    from public.orders o join public.customers c on c.id = o.customer_id
    where auth.uid() is not null
      and (c.user_id = auth.uid() or lower(c.email) = lower(auth.jwt()->>'email'))
  ) t;
$$;
revoke all on function public.my_orders() from public, anon;
grant execute on function public.my_orders() to authenticated;

-- Handy view for the team (visible only in the Supabase dashboard, not to the public):
create or replace view public.order_report
with (security_invoker = true) as
select o.order_number, o.created_at, c.first_name, c.last_name, c.email,
       o.appointment_date, o.appointment_time, o.session_type,
       string_agg(s.name || ' x' || oi.quantity, ', ') as services,
       o.total_cents / 100.0 as total_usd, o.paypal_order_id, o.status
from public.orders o
join public.customers c on c.id = o.customer_id
join public.order_items oi on oi.order_id = o.id
join public.services s on s.id = oi.service_id
group by o.id, c.id
order by o.created_at desc;
revoke all on public.order_report from anon, authenticated;
