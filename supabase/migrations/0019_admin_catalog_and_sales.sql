create extension if not exists pg_trgm with schema extensions;

create index products_catalog_sort_idx on public.products (is_featured desc, created_at desc, id desc)
  where is_active;
create index products_catalog_price_idx on public.products (price, id) where is_active;
create index products_name_search_idx on public.products using gin (name extensions.gin_trgm_ops);
create index products_description_search_idx on public.products using gin (description extensions.gin_trgm_ops)
  where is_active;
create index products_admin_created_idx on public.products (created_at, id);
create index orders_confirmed_at_idx on public.orders (verified_at, id) where verified_at is not null;

do $$
begin
  if to_regclass('storage.objects') is null then
    return;
  end if;
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('product-images', 'product-images', true, 614400, array['image/webp', 'image/jpeg', 'image/png']);

  create policy product_images_admin_insert on storage.objects for insert to authenticated
    with check (bucket_id = 'product-images' and (select private.is_admin())
      and name ~ '^[0-9a-f-]{36}/[0-9a-f]{64}\.(webp|jpg|png)$');
  create policy product_images_admin_read on storage.objects for select to authenticated
    using (bucket_id = 'product-images' and (select private.is_admin()));
end $$;

create table private.product_stock_additions (
  request_id uuid primary key,
  product_id uuid not null references public.products (id),
  units integer not null check (units > 0),
  admin_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index product_stock_additions_product_idx on private.product_stock_additions (product_id);
create index product_stock_additions_admin_idx on private.product_stock_additions (admin_id);

create function public.admin_save_product(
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
    set name = btrim(p_name), category_id = p_category_id, description = btrim(p_description), price = p_price,
        stock = p_stock, image_url = coalesce('product-images/' || p_image_path, image_url), updated_at = now()
    where id = p_id;
    if not found then
      raise exception 'PRODUCT_NOT_FOUND' using errcode = '22023';
    end if;
  end if;
  return p_id;
end;
$$;

create function public.admin_set_product_active(p_id uuid, p_active boolean)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  update public.products set is_active = p_active, updated_at = now() where id = p_id;
  return found;
end;
$$;

create function public.admin_add_product_stock(p_id uuid, p_units integer, p_request_id uuid)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  v_stock integer;
  v_previous private.product_stock_additions%rowtype;
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  if p_units is null or p_units < 1 or p_units > 100000 then
    raise exception 'INVALID_UNITS' using errcode = '22023';
  end if;
  select stock into v_stock from public.products where id = p_id for update;
  if not found then
    raise exception 'PRODUCT_NOT_FOUND' using errcode = '22023';
  end if;
  insert into private.product_stock_additions (request_id, product_id, units, admin_id)
  values (p_request_id, p_id, p_units, (select auth.uid()))
  on conflict (request_id) do nothing;
  if not found then
    select * into v_previous from private.product_stock_additions where request_id = p_request_id;
    if v_previous.product_id <> p_id or v_previous.units <> p_units then
      raise exception 'STOCK_REQUEST_MISMATCH' using errcode = '22023';
    end if;
    return v_stock;
  end if;
  update public.products set stock = stock + p_units, updated_at = now()
  where id = p_id returning stock into v_stock;
  return v_stock;
end;
$$;

create function private.confirmed_orders_on(p_day date, p_until timestamptz)
returns table (id uuid, order_number text, verified_at timestamptz, total integer)
language sql stable set search_path = ''
as $$
  select o.id, o.order_number, o.verified_at, o.total
  from public.orders o
  where o.verified_at >= (p_day::timestamp at time zone 'Asia/Jakarta')
    and o.verified_at < ((p_day + 1)::timestamp at time zone 'Asia/Jakarta')
    and o.verified_at <= p_until;
$$;

create function public.admin_daily_sales(p_day date)
returns jsonb language sql stable set search_path = ''
as $$
  select jsonb_build_object(
    'confirmed', count(*), 'total', coalesce(sum(total), 0),
    'waiting', (select count(*) from public.orders where payment_status = 'WAITING_VERIFICATION'),
    'as_of', statement_timestamp()
  )
  from private.confirmed_orders_on(p_day, statement_timestamp());
$$;

create function public.admin_daily_sales_rows(
  p_day date, p_until timestamptz, p_after_at timestamptz, p_after_id uuid
) returns table (id uuid, order_number text, verified_at timestamptz, total integer, merchant_reference text)
language sql stable set search_path = ''
as $$
  select o.id, o.order_number, o.verified_at, o.total, (
    select pp.merchant_reference from public.payment_proofs pp
    where pp.order_id = o.id and pp.status = 'ACCEPTED'
    order by pp.reviewed_at desc nulls last, pp.id desc limit 1
  )
  from private.confirmed_orders_on(p_day, p_until) o
  where p_after_at is null or (o.verified_at, o.id) > (p_after_at, p_after_id)
  order by o.verified_at, o.id limit 250;
$$;

revoke execute on function private.confirmed_orders_on(date, timestamptz) from public, anon;
grant execute on function private.confirmed_orders_on(date, timestamptz) to authenticated;
revoke execute on function
  public.admin_save_product(uuid,boolean,text,uuid,text,integer,integer,text),
  public.admin_set_product_active(uuid,boolean),
  public.admin_add_product_stock(uuid,integer,uuid),
  public.admin_daily_sales(date),
  public.admin_daily_sales_rows(date,timestamptz,timestamptz,uuid)
from public, anon;
grant execute on function
  public.admin_save_product(uuid,boolean,text,uuid,text,integer,integer,text),
  public.admin_set_product_active(uuid,boolean),
  public.admin_add_product_stock(uuid,integer,uuid),
  public.admin_daily_sales(date),
  public.admin_daily_sales_rows(date,timestamptz,timestamptz,uuid)
to authenticated;
