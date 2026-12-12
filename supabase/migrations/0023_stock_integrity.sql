-- 0023 — Integritas stok: admin_save_product tidak lagi menulis stok absolut.
--
-- Perubahan stok hanya melalui admin_add_product_stock (delta atomik + request_id
-- idempoten). CHECK constraint mencegah stok negatif dari race condition.

-- 1. Prevent negative stock at the database level.
alter table public.products add constraint products_stock_nonnegative check (stock >= 0);

-- 2. admin_save_product: update info produk tanpa menyentuh kolom stock.
--    p_stock dipertahankan di signature untuk kompatibilitas, diabaikan saat UPDATE.
create or replace function public.admin_save_product(
  p_id uuid, p_create boolean, p_name text, p_category_id uuid, p_description text,
  p_price integer, p_stock integer, p_image_path text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  if p_create and exists (select 1 from public.products where id = p_id) then
    return p_id;
  end if;
  if p_image_path is not null then
    if p_image_path !~ ('^' || p_id::text || '/[0-9a-f]{64}\.(webp|jpg|png)$') then
      raise exception 'INVALID_IMAGE_PATH' using errcode = '22023';
    end if;
    if not exists (select 1 from storage.objects where bucket_id = 'product-images' and name = p_image_path) then
      raise exception 'IMAGE_NOT_FOUND' using errcode = '22023';
    end if;
  end if;
  if p_create then
    if p_image_path is null then
      raise exception 'IMAGE_REQUIRED' using errcode = '22023';
    end if;
    insert into public.products (id, slug, name, category_id, description, price, stock, image_url)
    values (p_id, 'p-' || p_id::text, btrim(p_name), p_category_id, btrim(p_description),
      p_price, p_stock, 'product-images/' || p_image_path)
    on conflict (id) do nothing;
  else
    update public.products
    set name = btrim(p_name), category_id = p_category_id, description = btrim(p_description),
        price = p_price, image_url = coalesce('product-images/' || p_image_path, image_url),
        updated_at = now()
    where id = p_id;
    if not found then
      raise exception 'PRODUCT_NOT_FOUND' using errcode = '22023';
    end if;
  end if;
  return p_id;
end;
$$;

-- 3. admin_adjust_stock: delta atomik dengan proteksi konkurensi.
--    Gunakan ini untuk koreksi stok (tambah/kurang) tanpa menimpa reservasi.
create or replace function public.admin_adjust_stock(
  p_id uuid, p_delta integer, p_reason text default 'Koreksi stok admin'
) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_stock integer;
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  if p_delta is null or p_delta = 0 then
    raise exception 'INVALID_DELTA' using errcode = '22023';
  end if;
  if p_reason is null or length(btrim(p_reason)) < 3 then
    raise exception 'INVALID_REASON' using errcode = '22023';
  end if;

  -- Lock row, apply delta, return new stock. CHECK constraint prevents negative.
  update public.products
  set stock = stock + p_delta, updated_at = now()
  where id = p_id
  returning stock into v_stock;

  if not found then
    raise exception 'PRODUCT_NOT_FOUND' using errcode = '22023';
  end if;

  -- Audit trail
  insert into private.product_stock_additions (request_id, product_id, units, admin_id)
  values (gen_random_uuid(), p_id, abs(p_delta), (select auth.uid()));

  return v_stock;
end;
$$;

revoke execute on function public.admin_adjust_stock(uuid, integer, text)
  from public, anon;
grant execute on function public.admin_adjust_stock(uuid, integer, text)
  to authenticated;
