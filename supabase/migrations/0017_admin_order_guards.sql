create or replace function public.admin_set_order_status(p_order_id uuid, p_status text)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
  end if;

  if v_order.payment_status <> 'PAID'
     or v_order.stock_restored_at is not null
     or p_status is null
     or not ((v_order.order_status = 'CONFIRMED' and p_status = 'PROCESSING')
          or (v_order.order_status = 'PROCESSING' and p_status = 'COMPLETED')) then
    return jsonb_build_object('ok', false, 'code', 'INVALID_STATE');
  end if;

  update public.orders set order_status = p_status, updated_at = now()
    where id = p_order_id;
  return jsonb_build_object('ok', true, 'order_status', p_status);
end;
$$;

revoke execute on function public.admin_cancel_order(uuid, text) from public, anon, authenticated;
alter function public.admin_cancel_order(uuid, text) set schema private;

create function public.admin_cancel_order(p_order_id uuid, p_reason text, p_confirm_unshipped boolean)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  if char_length(btrim(p_reason)) > 500 then
    return jsonb_build_object('ok', false, 'code', 'NOTE_TOO_LONG');
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
  end if;
  if v_order.order_status in ('PENDING', 'CONFIRMED') and v_order.stock_restored_at is null then
    if v_order.payment_status = 'PAID' and p_confirm_unshipped is not true then
      return jsonb_build_object('ok', false, 'code', 'CONFIRM_UNSHIPPED_REQUIRED');
    end if;
    perform p.id from public.products p
    where p.id in (select product_id from public.order_items where order_id = p_order_id)
    order by p.id for update;
  end if;
  return private.admin_cancel_order(p_order_id, p_reason);
end;
$$;

revoke execute on function public.admin_cancel_order(uuid, text, boolean) from public, anon;
grant execute on function public.admin_cancel_order(uuid, text, boolean) to authenticated;

create index orders_admin_created_idx on public.orders (created_at, id);
create index orders_admin_waiting_idx on public.orders (created_at, id)
  where payment_status = 'WAITING_VERIFICATION';

create function public.list_admin_orders(
  p_order_number text, p_waiting boolean, p_after_at timestamptz, p_after_id uuid
)
returns table (
  id uuid, order_number text, customer_name text, customer_phone text, total integer,
  payment_status text, order_status text, payment_due_at timestamptz,
  created_at timestamptz, stock_restored_at timestamptz
)
language sql stable
set search_path = ''
as $$
  select o.id, o.order_number, o.customer_name, o.customer_phone, o.total, o.payment_status,
    o.order_status, o.payment_due_at, o.created_at, o.stock_restored_at
  from public.orders o
  where (p_order_number is null or o.order_number = p_order_number)
    and (not p_waiting or o.payment_status = 'WAITING_VERIFICATION')
    and (p_after_at is null or (o.created_at, o.id) > (p_after_at, p_after_id))
  order by o.created_at, o.id
  limit 51;
$$;

revoke execute on function public.list_admin_orders(text, boolean, timestamptz, uuid) from public, anon;
grant execute on function public.list_admin_orders(text, boolean, timestamptz, uuid) to authenticated;
