create extension if not exists pgcrypto;

do $$ begin
  create type user_role as enum ('customer', 'admin');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  role user_role not null default 'customer',
  email_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  images text[] not null default '{}',
  category_id uuid references public.categories(id) on delete set null,
  original_price integer not null default 0 check (original_price >= 0),
  selling_price integer not null default 0 check (selling_price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  address text not null,
  state text not null,
  city text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users(id) on delete restrict,
  address_id uuid references public.addresses(id),
  delivery_address jsonb not null,
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total >= 0),
  payment_status text not null default 'pending',
  delivery_status text not null default 'order_placed',
  payment_reference text,
  estimated_delivery_at timestamptz,
  courier_name text,
  tracking_number text,
  delivery_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0),
  line_total integer not null check (line_total >= 0)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  paystack_reference text not null unique,
  amount integer not null check (amount >= 0),
  status text not null default 'pending',
  provider_payload jsonb,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  event text not null,
  recipient_email text,
  payload jsonb not null default '{}'::jsonb,
  provider_status text not null default 'not_configured',
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  subscribed_at timestamptz not null default now()
);

create index if not exists idx_products_active_created on public.products(is_active, created_at desc);
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_orders_user on public.orders(user_id, created_at desc);
create index if not exists idx_orders_number on public.orders(order_number);
create index if not exists idx_order_items_order on public.order_items(order_id);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.order_status_history enable row level security;
alter table public.notification_logs enable row level security;
alter table public.newsletter_subscribers enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end;
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone, email_verified)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', null),
    coalesce(new.email_confirmed_at is not null, false)
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    phone = excluded.phone,
    email_verified = excluded.email_verified,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert or update on auth.users
for each row execute function public.handle_new_user();

create or replace function public.prevent_profile_role_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.role is distinct from new.role
    and auth.uid() is not null
    and not public.is_admin()
  then
    raise exception 'Only administrators can change roles';
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_profile_role_change on public.profiles;
create trigger prevent_profile_role_change
before update on public.profiles
for each row execute function public.prevent_profile_role_change();

drop policy if exists profiles_own_select on public.profiles;
create policy profiles_own_select on public.profiles for select
using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_own_update on public.profiles;
create policy profiles_own_update on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists categories_public_read on public.categories;
create policy categories_public_read on public.categories for select using (true);
drop policy if exists categories_admin_manage on public.categories;
create policy categories_admin_manage on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select using (is_active = true or public.is_admin());
drop policy if exists products_admin_manage on public.products;
create policy products_admin_manage on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists addresses_own on public.addresses;
create policy addresses_own on public.addresses for all
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists orders_own_read on public.orders;
create policy orders_own_read on public.orders for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists orders_admin_manage on public.orders;
create policy orders_admin_manage on public.orders for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_items_own_read on public.order_items;
create policy order_items_own_read on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);
drop policy if exists order_items_admin_manage on public.order_items;
create policy order_items_admin_manage on public.order_items for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists order_status_own_read on public.order_status_history;
create policy order_status_own_read on public.order_status_history for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);
drop policy if exists order_status_admin_manage on public.order_status_history;
create policy order_status_admin_manage on public.order_status_history for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists order_status_customer_create on public.order_status_history;
create policy order_status_customer_create on public.order_status_history for insert
with check (
  exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = auth.uid()
  )
);

drop policy if exists payments_own_read on public.payments;
create policy payments_own_read on public.payments for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);
drop policy if exists payments_admin_manage on public.payments;
create policy payments_admin_manage on public.payments for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists notification_logs_admin_read on public.notification_logs;
create policy notification_logs_admin_read on public.notification_logs for select using (public.is_admin());
drop policy if exists newsletter_public_insert on public.newsletter_subscribers;
create policy newsletter_public_insert on public.newsletter_subscribers for insert
with check (true);

create or replace function public.confirm_order_payment(
  p_order_id uuid,
  p_reference text,
  p_amount integer,
  p_payload jsonb default '{}'::jsonb
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_existing public.payments%rowtype;
  v_item record;
  v_stock integer;
  v_active boolean;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    return false;
  end if;
  if p_amount != v_order.total then
    return false;
  end if;

  select * into v_existing
  from public.payments
  where paystack_reference = p_reference
  for update;

  if v_existing.id is not null then
    if v_existing.status = 'success' or v_order.payment_status = 'paid' then
      return true;
    end if;
  end if;

  for v_item in
    select oi.product_id, sum(oi.quantity)::integer as quantity
    from public.order_items oi
    where oi.order_id = p_order_id
    group by oi.product_id
  loop
    select p.stock_quantity, p.is_active
    into v_stock, v_active
    from public.products p
    where p.id = v_item.product_id
    for update;

    if v_active is distinct from true or v_stock is null or v_stock < v_item.quantity then
      update public.orders
      set payment_status = 'failed',
          delivery_status = 'payment_failed',
          updated_at = now()
      where id = p_order_id;
      return false;
    end if;
  end loop;

  for v_item in
    select oi.product_id, sum(oi.quantity)::integer as quantity
    from public.order_items oi
    where oi.order_id = p_order_id
    group by oi.product_id
  loop
    update public.products
    set stock_quantity = stock_quantity - v_item.quantity,
        updated_at = now()
    where id = v_item.product_id;
  end loop;

  insert into public.payments (
    order_id,
    paystack_reference,
    amount,
    status,
    provider_payload,
    verified_at
  )
  values (
    p_order_id,
    p_reference,
    p_amount,
    'success',
    p_payload,
    now()
  )
  on conflict (paystack_reference) do update set
    status = 'success',
    provider_payload = excluded.provider_payload,
    verified_at = now();

  update public.orders
  set payment_status = 'paid',
      payment_reference = p_reference,
      delivery_status = 'payment_confirmed',
      updated_at = now()
  where id = p_order_id;

  insert into public.order_status_history (order_id, status, notes)
  values (p_order_id, 'payment_confirmed', 'Payment confirmed');

  return true;
end;
$$;

create or replace function public.record_failed_payment(
  p_order_id uuid,
  p_reference text,
  p_status text,
  p_payload jsonb default '{}'::jsonb
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    return false;
  end if;
  if v_order.payment_status = 'paid' then
    return true;
  end if;

  insert into public.payments (
    order_id,
    paystack_reference,
    amount,
    status,
    provider_payload
  )
  values (p_order_id, p_reference, v_order.total, p_status, p_payload)
  on conflict (paystack_reference) do update set
    status = excluded.status,
    provider_payload = excluded.provider_payload;

  update public.orders
  set payment_status = p_status,
      payment_reference = p_reference,
      updated_at = now()
  where id = p_order_id;
  return true;
end;
$$;

revoke all on function public.confirm_order_payment(uuid, text, integer, jsonb)
  from public, anon, authenticated;
grant execute on function public.confirm_order_payment(uuid, text, integer, jsonb)
  to service_role;

revoke all on function public.record_failed_payment(uuid, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.record_failed_payment(uuid, text, text, jsonb)
  to service_role;

