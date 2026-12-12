-- Regresi konkurensi stok: admin_save_product tidak menimpa, admin_adjust_stok delta,
-- checkout bersamaan dengan admin ubah produk/tambah stok, idempotensi tambah stok.
-- Semua di-rollback.

begin;

do $$
declare
  admin uuid := gen_random_uuid();
  pid uuid := gen_random_uuid();
  cid uuid := gen_random_uuid();
  stock_before integer;
  stock_after integer;
  r jsonb;
  req1 uuid := gen_random_uuid();
  req2 uuid := gen_random_uuid();
  req3 uuid := gen_random_uuid();
  client_key text := repeat('d', 64);
begin
  -- Setup admin + kategori + produk
  insert into auth.users (id, email) values (admin, 'stock-integrity@attention.test');
  insert into public.admin_users (user_id, name) values (admin, 'Admin Stok');
  perform set_config('request.jwt.claims', json_build_object('sub', admin)::text, true);

  insert into public.categories (id, name, slug) values (cid, 'Kategori Stok', 'kategori-stok');
  insert into public.products (id, slug, name, category_id, description, price, stock, image_url)
    values (pid, 'p-stok-integrity', 'Produk Stok', cid, '', 50000, 50, 'product-images/test.webp');

  -- C1: admin_save_product (update info) tidak mengubah stok
  perform public.admin_save_product(pid, false, 'Produk Stok v2', cid, 'Deskripsi baru', 60000, 999, null);
  select stock into stock_after from public.products where id = pid;
  assert stock_after = 50, 'save product overwrote stock: ' || stock_after::text;

  -- C2: admin_adjust_stok tambah
  select public.admin_adjust_stock(pid, 10, 'Tambah 10') into stock_after;
  assert stock_after = 60, 'adjust add failed: ' || stock_after::text;

  -- C3: admin_adjust_stok kurang
  select public.admin_adjust_stock(pid, -5, 'Kurang 5') into stock_after;
  assert stock_after = 55, 'adjust subtract failed: ' || stock_after::text;

  -- C4: idempotensi admin_add_product_stock (request_id sama)
  assert public.admin_add_product_stock(pid, 3, req1) = 58;
  assert public.admin_add_product_stock(pid, 3, req1) = 58, 'add stock not idempotent';

  -- C5: request_id sama, unit beda → ditolak
  begin
    perform public.admin_add_product_stock(pid, 5, req1);
    raise exception 'expected STOCK_REQUEST_MISMATCH';
  exception when others then
    assert sqlerrm = 'STOCK_REQUEST_MISMATCH';
  end;
  assert (select stock from public.products where id = pid) = 58, 'mismatch changed stock';

  -- C6: dua operasi stok berbeda berturut-turut (request_id berbeda)
  assert public.admin_add_product_stock(pid, 2, req2) = 60;
  assert public.admin_add_product_stock(pid, 4, req3) = 64;

  -- C7: checkout + admin ubah produk bersamaan
  r := public.place_order(gen_random_uuid(), 'Uji Konkurensi', '081321123499', 'pickup', '', '',
    jsonb_build_array(jsonb_build_object('product_id', pid, 'quantity', 3)), client_key);
  assert r->>'ok' = 'true', 'checkout failed: ' || r::text;
  perform public.admin_save_product(pid, false, 'Produk Stok v3', cid, 'During checkout', 70000, 999, null);
  assert (select stock from public.products where id = pid) = 61, 'concurrent save overwrote stock';

  -- C8: checkout + admin_adjust_stok bersamaan
  r := public.place_order(gen_random_uuid(), 'Uji Konkurensi 2', '081321123498', 'pickup', '', '',
    jsonb_build_array(jsonb_build_object('product_id', pid, 'quantity', 5)), client_key);
  assert r->>'ok' = 'true', 'checkout 2 failed';
  perform public.admin_adjust_stock(pid, 20, 'Adjust during checkout');
  assert (select stock from public.products where id = pid) = 76, 'concurrent adjust broke stock';

  -- C9: stok tidak negatif (CHECK constraint)
  begin
    perform public.admin_adjust_stock(pid, -999999, 'Force negative');
    raise exception 'expected negative stock rejection';
  exception when check_violation then null;
  end;

  -- C10: server tolak request_id tanpa format UUID
  begin
    perform public.admin_add_product_stock(pid, 1, 'not-a-uuid');
    raise exception 'expected invalid request_id rejection';
  exception when others then
    assert sqlerrm != 'STOCK_REQUEST_MISMATCH', 'server accepted invalid request_id';
  end;

end $$;

rollback;
