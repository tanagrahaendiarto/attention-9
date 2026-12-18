create table private.checkout_rate_limits (
  window_started_at timestamptz not null,
  client_key text not null,
  attempts integer not null,
  primary key (window_started_at, client_key)
);

create function private.checkout_phone(p_phone text) returns text
language sql immutable strict
set search_path = ''
as $$
  select regexp_replace(btrim(p_phone), '^(\+?62|0)', '0');
$$;

create index orders_active_reservations_phone_idx
  on public.orders (private.checkout_phone(customer_phone))
  where order_status = 'PENDING' and stock_restored_at is null;

revoke execute on function public.place_order(uuid, text, text, text, text, text, jsonb)
  from public, anon, authenticated, service_role;
alter function public.place_order(uuid, text, text, text, text, text, jsonb) set schema private;

create function public.place_order(
  p_idempotency_key uuid,
  p_customer_name text,
  p_customer_phone text,
  p_delivery_method text,
  p_customer_address text,
  p_customer_note text,
  p_items jsonb,
  p_client_key text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_existing public.orders%rowtype;
  v_phone text := private.checkout_phone(p_customer_phone);
begin
  if p_idempotency_key is null
     or v_phone is null or v_phone !~ '^08[1-9][0-9]{6,11}$'
     or p_client_key is null or p_client_key !~ '^[a-f0-9]{64}$'
     or p_delivery_method is null then
    return jsonb_build_object('ok', false, 'code', 'INVALID_CUSTOMER');
  end if;

  -- Resolve concurrent replays before stock or admission checks.
  perform pg_advisory_xact_lock(1, hashtext(p_idempotency_key::text));
  select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
  if found then
    if v_existing.customer_name is distinct from btrim(p_customer_name)
       or private.checkout_phone(v_existing.customer_phone) is distinct from v_phone
       or v_existing.delivery_method is distinct from p_delivery_method
       or v_existing.customer_address is distinct from nullif(btrim(p_customer_address), '')
       or v_existing.customer_note is distinct from nullif(btrim(p_customer_note), '') then
      return jsonb_build_object('ok', false, 'code', 'IDEMPOTENCY_PAYLOAD_MISMATCH');
    end if;
  else
    insert into private.checkout_rate_limits as limits (window_started_at, client_key, attempts)
    values (date_trunc('minute', clock_timestamp()), p_client_key, 1)
    on conflict (window_started_at, client_key) do update set attempts = limits.attempts + 1
      where limits.attempts < 60;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'RATE_LIMITED');
    end if;

    perform pg_advisory_xact_lock(2, hashtext(v_phone));
    if (select count(*) from public.orders
        where private.checkout_phone(customer_phone) = v_phone
          and order_status = 'PENDING'
          and stock_restored_at is null
          and (payment_due_at > clock_timestamp() or payment_status = 'WAITING_VERIFICATION')) >= 3 then
      return jsonb_build_object('ok', false, 'code', 'RESERVATION_LIMIT');
    end if;
  end if;

  return private.place_order(p_idempotency_key, p_customer_name, v_phone,
    p_delivery_method, p_customer_address, p_customer_note, p_items);
end;
$$;

revoke execute on function public.place_order(uuid, text, text, text, text, text, jsonb, text)
  from public, anon, authenticated;
grant execute on function public.place_order(uuid, text, text, text, text, text, jsonb, text)
  to service_role;
