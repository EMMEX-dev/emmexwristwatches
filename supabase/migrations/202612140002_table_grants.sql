grant usage on schema public to anon, authenticated, service_role;

grant select on public.categories, public.products to anon;
grant select, insert, update, delete
  on public.categories, public.products
  to authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
grant select, update, delete on public.orders to authenticated;
grant select, update, delete on public.order_items to authenticated;
grant select on public.payments to authenticated;
grant select, insert, update, delete on public.order_status_history to authenticated;
grant select on public.notification_logs to authenticated;

grant all privileges on
  public.profiles,
  public.categories,
  public.products,
  public.addresses,
  public.orders,
  public.order_items,
  public.payments,
  public.order_status_history,
  public.notification_logs,
  public.newsletter_subscribers
to service_role;

grant execute on function public.confirm_order_payment(uuid, text, integer, jsonb)
  to service_role;
grant execute on function public.record_failed_payment(uuid, text, text, jsonb)
  to service_role;
