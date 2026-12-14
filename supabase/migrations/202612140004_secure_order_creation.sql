drop policy if exists orders_customer_create on public.orders;
drop policy if exists order_items_customer_create on public.order_items;

revoke insert on public.orders, public.order_items
  from public, anon, authenticated;
