begin;

insert into public.categories (id, name, slug) values
  ('b1111111-1111-4111-8111-111111111111', 'Kategori Uji', 'kategori-uji-checkout');
insert into public.products (id, slug, name, category_id, description, price, stock, image_url)
values ('b2222222-2222-4222-8222-222222222222', 'produk-uji-checkout', 'Produk Uji',
  'b1111111-1111-4111-8111-111111111111', '', 95000, 42, 'product-images/test-only.webp');

do $$
declare
  product uuid := (select id from public.products where slug = 'produk-uji-checkout');
  stock_before integer := (select stock from public.products where id = product);
  client_key text := repeat('b', 64);
  order_key uuid := gen_random_uuid();
  a jsonb;
  b jsonb;
  r jsonb;
  a_id uuid;
  b_id uuid;
  old_path text;
  new_path text;
  old_proof uuid;
  new_proof uuid;
  second_proof uuid;
  items jsonb := jsonb_build_array(jsonb_build_object('product_id', product, 'quantity', 1));
  admin uuid := gen_random_uuid();
begin
  insert into auth.users (id, email) values (admin, 'checkout-safety@attention.test');
  insert into public.admin_users (user_id, name) values (admin, 'Admin Regresi');
  perform set_config('request.jwt.claims', json_build_object('sub', admin)::text, true);

  -- B1: both expired orders share a product; the entire quantity returns exactly once.
  a := public.place_order(gen_random_uuid(), 'Uji Expiry A', '081321123450', 'pickup', '', '',
    jsonb_build_array(jsonb_build_object('product_id', product, 'quantity', 2)), client_key);
  b := public.place_order(gen_random_uuid(), 'Uji Expiry B', '081321123451', 'pickup', '', '',
    jsonb_build_array(jsonb_build_object('product_id', product, 'quantity', 3)), client_key);
  assert a->>'ok' = 'true' and b->>'ok' = 'true', 'expiry fixtures failed';
  assert (select stock from public.products where id = product) = stock_before - 5, 'expected five reserved units';
  update public.orders set payment_due_at = now() - interval '1 minute'
    where order_number in (a->>'order_number', b->>'order_number');
  r := private.expire_unpaid_orders_batch();
  assert (r->>'expired')::int = 2, 'expected two expired orders';
  assert (select stock from public.products where id = product) = stock_before, 'restock must return 2 + 3 = 5';
  r := public.expire_unpaid_orders();
  assert r->>'expired' = '0', 'expiry must not process the same orders again';
  assert (select stock from public.products where id = product) = stock_before, 'expiry replay changed stock';

  -- B4: fresh checkouts are admitted only through the server credential. Replays
  -- still return the original result when the phone and client have hit their limits.
  assert not has_function_privilege('anon', 'public.place_order(uuid,text,text,text,text,text,jsonb,text)', 'EXECUTE');
  assert not has_function_privilege('authenticated', 'public.place_order(uuid,text,text,text,text,text,jsonb,text)', 'EXECUTE');
  assert has_function_privilege('service_role', 'public.place_order(uuid,text,text,text,text,text,jsonb,text)', 'EXECUTE');
  a := public.place_order(order_key, 'Uji Checkout', '081321123452', 'pickup', '', '', items, client_key);
  assert a->>'ok' = 'true', 'first reservation failed';
  for n in 1..2 loop
    r := public.place_order(gen_random_uuid(), 'Uji Checkout', '+6281321123452', 'pickup', '', '', items, client_key);
    assert r->>'ok' = 'true';
  end loop;
  r := public.place_order(gen_random_uuid(), 'Uji Checkout', '6281321123452', 'pickup', '', '', items, client_key);
  assert r->>'code' = 'RESERVATION_LIMIT', 'fourth active order for the same phone was not blocked';
  assert (select stock from public.products where id = product) = stock_before - 3;
  insert into private.checkout_rate_limits (window_started_at, client_key, attempts)
    values (date_trunc('minute', clock_timestamp()), repeat('c', 64), 60),
           (date_trunc('minute', clock_timestamp()) + interval '1 minute', repeat('c', 64), 60);
  r := public.place_order(gen_random_uuid(), 'Uji Checkout', '081321123453', 'pickup', '', '', items, repeat('c', 64));
  assert r->>'code' = 'RATE_LIMITED', 'rate limit failed';
  r := public.place_order(order_key, 'Uji Checkout', '+6281321123452', 'pickup', '', '', items, repeat('c', 64));
  assert r->>'existing' = 'true' and r->>'order_number' = a->>'order_number', 'checkout replay changed order';
  r := public.place_order(order_key, 'Uji Checkout', '081321123452', 'delivery', 'Alamat uji berbeda', '', items, client_key);
  assert r->>'code' = 'IDEMPOTENCY_PAYLOAD_MISMATCH', 'changed delivery data reused an order';

  -- B2: the assigned path stays the same across retries and only a stored object can finalize.
  a_id := (select id from public.orders where order_number = a->>'order_number');
  old_path := public.get_payment_upload_path(a->>'order_number', a->>'access_token');
  assert old_path = public.get_payment_upload_path(a->>'order_number', a->>'access_token');
  assert public.get_payment_upload_path(a->>'order_number', b->>'access_token') is null;
  assert private.proof_path_can_upload(old_path) and not private.proof_path_can_upload(old_path || '/other');
  r := public.submit_payment_proof(a->>'order_number', a->>'access_token', old_path);
  assert r->>'code' = 'PROOF_MISSING';
  assert (select payment_status from public.orders where id = a_id) = 'UNPAID';
  insert into storage.objects (bucket_id, name, metadata)
    values ('payment-proofs', old_path, '{"mimetype":"image/png","size":32}');
  r := public.submit_payment_proof(a->>'order_number', a->>'access_token', old_path);
  assert r->>'ok' = 'true' and r->>'existing' = 'false';
  r := public.submit_payment_proof(a->>'order_number', a->>'access_token', old_path);
  assert r->>'ok' = 'true' and r->>'existing' = 'true';
  assert (select count(*) from public.payment_proofs where order_id = a_id) = 1;
  old_proof := (select id from public.payment_proofs where order_id = a_id);

  -- B3: a tab with the old proof cannot approve a replacement it has never shown.
  r := public.admin_verify_payment(a_id, old_proof, false, 'Gambar terlalu gelap', null, null);
  assert r->>'ok' = 'true';
  new_path := public.get_payment_upload_path(a->>'order_number', a->>'access_token');
  assert old_path <> new_path and not private.proof_path_can_upload(old_path);
  insert into storage.objects (bucket_id, name, metadata)
    values ('payment-proofs', new_path, '{"mimetype":"image/png","size":40}');
  r := public.submit_payment_proof(a->>'order_number', a->>'access_token', new_path);
  assert r->>'ok' = 'true';
  new_proof := (select id from public.payment_proofs where order_id = a_id and status = 'PENDING');
  r := public.admin_verify_payment(a_id, old_proof, true, '', 'REGRESS-MUTASI-1', (a->>'total')::int);
  assert r->>'code' = 'STALE_PROOF';
  assert (select status from public.payment_proofs where id = new_proof) = 'PENDING';
  r := public.admin_verify_payment(a_id, new_proof, true, '', 'REGRESS-MUTASI-1', 1);
  assert r->>'code' = 'INVALID_MERCHANT_PAYMENT';
  r := public.admin_verify_payment(a_id, new_proof, true, '', 'REGRESS-MUTASI-1', (a->>'total')::int);
  assert r->>'ok' = 'true';
  r := public.submit_payment_proof(a->>'order_number', a->>'access_token', new_path);
  assert r->>'existing' = 'true', 'customer finalization should replay after approval';

  b := public.place_order(gen_random_uuid(), 'Uji Transaksi', '081321123453', 'pickup', '', '', items, client_key);
  b_id := (select id from public.orders where order_number = b->>'order_number');
  new_path := public.get_payment_upload_path(b->>'order_number', b->>'access_token');
  insert into storage.objects (bucket_id, name, metadata)
    values ('payment-proofs', new_path, '{"mimetype":"image/png","size":40}');
  r := public.submit_payment_proof(b->>'order_number', b->>'access_token', new_path);
  assert r->>'ok' = 'true';
  second_proof := (select id from public.payment_proofs where order_id = b_id);
  r := public.admin_verify_payment(b_id, second_proof, true, '', 'regress-mutasi-1', (b->>'total')::int);
  assert r->>'code' = 'DUPLICATE_MERCHANT_PAYMENT';
  r := public.admin_verify_payment(b_id, second_proof, true, '', 'REGRESS-MUTASI-2', (b->>'total')::int);
  assert r->>'ok' = 'true';

  -- B6: paid cancellation requires confirmation atomically; terminal orders stay closed.
  r := public.admin_cancel_order(a_id, 'Batal uji', false);
  assert r->>'code' = 'CONFIRM_UNSHIPPED_REQUIRED';
  r := public.admin_cancel_order(a_id, 'Batal uji', true);
  assert r->>'ok' = 'true';
  r := public.admin_set_order_status(a_id, 'PROCESSING');
  assert r->>'code' = 'INVALID_STATE';
  assert (select order_status from public.orders where id = a_id) = 'CANCELLED';
  r := public.admin_set_order_status(b_id, 'COMPLETED');
  assert r->>'code' = 'INVALID_STATE';
  r := public.admin_set_order_status(b_id, 'PROCESSING');
  assert r->>'ok' = 'true';
  r := public.admin_set_order_status(b_id, 'COMPLETED');
  assert r->>'ok' = 'true';
  r := public.admin_set_order_status(b_id, 'PROCESSING');
  assert r->>'code' = 'INVALID_STATE';
end;
$$;

-- B5: codes 201 and 500 sit beyond the old dashboard limit. All rows share
-- a timestamp so paging also exercises the id tie-breaker.
insert into public.orders (
  id, order_number, access_token, idempotency_key, payload_fingerprint,
  customer_name, customer_phone, delivery_method, subtotal, total, payment_status, created_at
)
select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid,
  'ORD-20200101-' || lpad(n::text, 4, '0'), encode(extensions.gen_random_bytes(16), 'hex'),
  gen_random_uuid(), repeat('a', 64), 'Pesanan Regresi', '081321123454', 'pickup', 1, 1,
  case when n in (201, 500) then 'WAITING_VERIFICATION' else 'UNPAID' end, '2020-01-01'
from generate_series(1, 500) n;

set local role authenticated;
do $$
declare
  seen text[] := '{}';
  offset_count integer := 0;
  batch text[];
begin
  assert (select count(*) from public.list_admin_orders_page('ORD-20200101-0201', false, 'terbaru', 0, 25)) = 1;
  assert (select count(*) from public.list_admin_orders_page('ORD-20200101-0500', false, 'terbaru', 0, 25)) = 1;
  assert (select count(*) from public.list_admin_orders_page(null, true, 'terbaru', 0, 25)
    where order_number like 'ORD-20200101-%') = 2;

  -- Telusuri 500 baris (timestamp sama) lewat halaman 25; urutan id stabil.
  loop
    select array_agg(o.order_number order by o.created_at, o.id) into batch
    from public.list_admin_orders_page(null, false, 'terlama', offset_count, 25) o;
    exit when batch is null or cardinality(batch) = 0;
    seen := seen || batch;
    offset_count := offset_count + 25;
  end loop;
  assert (select count(*) from unnest(seen) n where n like 'ORD-20200101-%') = 500, 'pagination gagal menampilkan seluruh 500 pesanan regresi';
  assert (select count(distinct n) from unnest(seen) n where n like 'ORD-20200101-%') = 500, 'dashboard repeated or skipped an order';
  assert seen[201] = 'ORD-20200101-0201' and seen[500] = 'ORD-20200101-0500';
  perform set_config('request.jwt.claims', '{}', true);
  assert (select count(*) from public.list_admin_orders_page(null, false, 'terbaru', 0, 25)) = 0, 'dashboard bypassed admin RLS';
end;
$$;
rollback;
