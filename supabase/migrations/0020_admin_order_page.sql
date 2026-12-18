-- 0020 — Daftar pesanan admin: halaman + urutan stabil + sort di DB.
--
-- Menggantikan list_admin_orders (keyset tertua-dulu) dengan versi berbasis
-- halaman (offset) yang bisa diurutkan terbaru/terlama, memakai ikatan ID
-- supaya urutan selalu stabil. Pencarian nomor pesanan & filter antrean
-- tetap dievaluasi di DB.

create function public.list_admin_orders_page(
  p_order_number text, p_waiting boolean, p_sort text, p_offset integer, p_limit integer
)
returns table (
  id uuid, order_number text, customer_name text, customer_phone text, total integer,
  payment_status text, order_status text, payment_due_at timestamptz,
  created_at timestamptz, stock_restored_at timestamptz
)
language plpgsql stable
set search_path = ''
as $$
declare
  v_limit integer := least(greatest(coalesce(p_limit, 25), 1), 100);
  v_offset integer := greatest(coalesce(p_offset, 0), 0);
begin
  if p_sort = 'terlama' then
    return query
      select o.id, o.order_number, o.customer_name, o.customer_phone, o.total,
        o.payment_status, o.order_status, o.payment_due_at, o.created_at, o.stock_restored_at
      from public.orders o
      where (p_order_number is null or o.order_number = p_order_number)
        and (not p_waiting or o.payment_status = 'WAITING_VERIFICATION')
      order by o.created_at asc, o.id asc
      limit v_limit offset v_offset;
  else
    return query
      select o.id, o.order_number, o.customer_name, o.customer_phone, o.total,
        o.payment_status, o.order_status, o.payment_due_at, o.created_at, o.stock_restored_at
      from public.orders o
      where (p_order_number is null or o.order_number = p_order_number)
        and (not p_waiting or o.payment_status = 'WAITING_VERIFICATION')
      order by o.created_at desc, o.id desc
      limit v_limit offset v_offset;
  end if;
end;
$$;

drop function public.list_admin_orders(text, boolean, timestamptz, uuid);

revoke execute on function public.list_admin_orders_page(text, boolean, text, integer, integer) from public, anon;
grant execute on function public.list_admin_orders_page(text, boolean, text, integer, integer) to authenticated;
