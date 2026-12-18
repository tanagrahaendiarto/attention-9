-- Regresi fitur admin baru: kelola produk (buat/ubah/nonaktif/stok) dan
-- rekap harian WIB. Berjalan transaksional (rollback) seperti checkout-safety.

begin;

insert into public.categories (id, name, slug) values
  ('c1111111-1111-4111-8111-111111111111', 'Kategori Uji', 'kategori-uji-admin');

do $$
declare
  admin uuid := gen_random_uuid();
  category uuid := (select id from public.categories where slug = 'kategori-uji-admin');
  pid uuid := gen_random_uuid();
  img_path text := pid::text || '/' || repeat('a', 64) || '.webp';
  req_id uuid := gen_random_uuid();
  r uuid;
  sales jsonb;
begin
  insert into auth.users (id, email) values (admin, 'catalog@attention.test');
  insert into public.admin_users (user_id, name) values (admin, 'Admin Katalog');
  perform set_config('request.jwt.claims', json_build_object('sub', admin)::text, true);

  insert into storage.objects (bucket_id, name, metadata)
    values ('product-images', img_path, '{"mimetype":"image/webp","size":1000}');

  -- Buat produk wajib gambar.
  begin
    perform public.admin_save_product(pid, true, 'Produk Baru', category, 'Deskripsi', 50000, 10, null);
    raise exception 'expected IMAGE_REQUIRED';
  exception when others then
    assert sqlerrm = 'IMAGE_REQUIRED', 'create tanpa gambar harus ditolak';
  end;

  r := public.admin_save_product(pid, true, 'Produk Baru', category, 'Deskripsi', 50000, 10, img_path);
  assert r = pid;
  assert (select stock from public.products where id = pid) = 10;

  -- Create idempoten: retry tidak menggandakan produk.
  r := public.admin_save_product(pid, true, 'Produk Baru', category, 'Deskripsi', 50000, 10, img_path);
  assert r = pid;
  assert (select count(*) from public.products where id = pid) = 1;

  -- Ubah harga tanpa mengunggah ulang foto — stok TIDAK berubah.
  r := public.admin_save_product(pid, false, 'Produk Baru v2', category, 'Deskripsi', 60000, 999, null);
  assert (select price from public.products where id = pid) = 60000;
  assert (select stock from public.products where id = pid) = 10, 'save product should not overwrite stock';
  assert (select image_url from public.products where id = pid) = 'product-images/' || img_path;

  -- Nonaktifkan.
  assert public.admin_set_product_active(pid, false) = true;
  assert (select is_active from public.products where id = pid) = false;
  assert public.admin_set_product_active(pid, true) = true;

  -- Tambah stok atomik + idempoten (request_id sama tidak menambah lagi).
  assert public.admin_add_product_stock(pid, 5, req_id) = 15;
  assert public.admin_add_product_stock(pid, 5, req_id) = 15, 'replay tambah stok harus idempoten';

  -- Request_id sama tapi unit berbeda → ditolak.
  begin
    perform public.admin_add_product_stock(pid, 7, req_id);
    raise exception 'expected STOCK_REQUEST_MISMATCH';
  exception when others then
    assert sqlerrm = 'STOCK_REQUEST_MISMATCH';
  end;

  -- Non-admin tidak bisa menambah stok.
  perform set_config('request.jwt.claims', '{}', true);
  begin
    perform public.admin_add_product_stock(pid, 1, gen_random_uuid());
    raise exception 'expected FORBIDDEN';
  exception when others then
    assert sqlerrm = 'FORBIDDEN';
  end;
  perform set_config('request.jwt.claims', json_build_object('sub', admin)::text, true);
end;
$$;

-- Rekap harian WIB: batas hari = Asia/Jakarta, bukan UTC.
do $$
declare
  admin uuid := gen_random_uuid();
  sales jsonb;
begin
  insert into auth.users (id, email) values (admin, 'sales@attention.test');
  insert into public.admin_users (user_id, name) values (admin, 'Admin Sales');
  perform set_config('request.jwt.claims', json_build_object('sub', admin)::text, true);

  insert into public.orders (
    id, order_number, access_token, idempotency_key, payload_fingerprint,
    customer_name, customer_phone, delivery_method, subtotal, total,
    payment_status, order_status, verified_at, created_at
  ) values
    ('00000000-0000-0000-0000-0000000000b1', 'ORD-20991119-0001', repeat('b', 32), gen_random_uuid(), repeat('a', 64),
     'Pembeli Satu', '08123412341', 'pickup', 1000, 1000, 'PAID', 'CONFIRMED', '2026-11-19 18:00:00+00', '2026-11-19 10:00:00+00'),
    ('00000000-0000-0000-0000-0000000000b2', 'ORD-20991119-0002', repeat('c', 32), gen_random_uuid(), repeat('a', 64),
     'Pembeli Dua', '08123412342', 'pickup', 2000, 2000, 'PAID', 'CONFIRMED', '2026-11-20 10:00:00+00', '2026-11-20 02:00:00+00'),
    ('00000000-0000-0000-0000-0000000000b3', 'ORD-20991119-0003', repeat('d', 32), gen_random_uuid(), repeat('a', 64),
     'Pembeli Tiga', '08123412343', 'pickup', 4000, 4000, 'PAID', 'CONFIRMED', '2026-11-20 17:30:00+00', '2026-11-20 09:00:00+00');

  -- WIB 20 Nov = UTC 19 Nov 17:00 s.d. 20 Nov 17:00.
  -- 18:00 UTC 19 Nov (01:00 WIB 20 Nov) + 10:00 UTC 20 Nov (17:00 WIB) masuk 20 Nov.
  sales := public.admin_daily_sales('2026-11-20');
  assert (sales->>'confirmed')::int = 2, 'rekap 20 Nov harus 2 order (batas WIB)';
  assert (sales->>'total')::int = 3000;

  -- 17:30 UTC 20 Nov = 00:30 WIB 21 Nov → masuk 21 Nov.
  sales := public.admin_daily_sales('2026-11-21');
  assert (sales->>'confirmed')::int = 1;
  assert (sales->>'total')::int = 4000;

  -- Hari kosong → Rp0.
  sales := public.admin_daily_sales('2026-11-19');
  assert (sales->>'confirmed')::int = 0 and (sales->>'total')::int = 0;

  -- Baris rekap (dasar Excel) harus cocok dengan kartu dashboard.
  assert (select count(*) from public.admin_daily_sales_rows('2026-11-20', now(), null, null)) = 2;
  assert (select coalesce(sum(total), 0) from public.admin_daily_sales_rows('2026-11-20', now(), null, null)) = 3000;
end;
$$;

rollback;
