create function private.expire_unpaid_orders_batch()
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_ids uuid[];
begin
  select array(select o.id
    from public.orders o
    where o.order_status = 'PENDING'
      and o.payment_status in ('UNPAID', 'REJECTED')
      and o.payment_due_at <= now()
      and o.stock_restored_at is null
    order by o.payment_due_at, o.id
    limit 100
    for update skip locked)
  into v_ids;

  perform p.id
  from public.products p
  where p.id in (select product_id from public.order_items where order_id = any(v_ids))
  order by p.id
  for update;

  update public.products p
  set stock = p.stock + restock.quantity, updated_at = now()
  from (
    select product_id, sum(quantity) as quantity
    from public.order_items
    where order_id = any(v_ids)
    group by product_id
  ) restock
  where p.id = restock.product_id;

  update public.orders
  set order_status = 'EXPIRED', stock_restored_at = now(), updated_at = now()
  where id = any(v_ids);

  return jsonb_build_object('ok', true, 'expired', cardinality(v_ids));
end;
$$;

revoke execute on function private.expire_unpaid_orders_batch() from public, anon, authenticated;

create or replace function public.expire_unpaid_orders()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  return private.expire_unpaid_orders_batch();
end;
$$;
