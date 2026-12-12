-- Kategori nonaktif tidak dapat dipakai untuk produk aktif.
alter table public.categories add column is_active boolean not null default true;

create function public.admin_save_category(p_id uuid, p_name text, p_slug text, p_active boolean)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare v_id uuid;
begin
  if not private.is_admin() then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  if p_name is null or char_length(btrim(p_name)) not between 2 and 40
     or p_slug is null or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
     or char_length(p_slug) > 80 or p_active is null then
    raise exception 'INVALID_CATEGORY' using errcode = '22023';
  end if;
  if p_id is null then
    insert into public.categories(name, slug, is_active) values (btrim(p_name), p_slug, p_active)
      returning id into v_id;
  else
    select id into v_id from public.categories where id = p_id for update;
    if not found then raise exception 'CATEGORY_NOT_FOUND' using errcode = '22023'; end if;
    if not p_active and exists (select 1 from public.products where category_id = p_id and is_active) then
      raise exception 'CATEGORY_HAS_ACTIVE_PRODUCTS' using errcode = '22023';
    end if;
    update public.categories set name = btrim(p_name), slug = p_slug, is_active = p_active where id = p_id;
  end if;
  return v_id;
end $$;

create function public.admin_delete_category(p_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  delete from public.categories where id = p_id;
  return found;
exception when foreign_key_violation then
  raise exception 'CATEGORY_IN_USE' using errcode = '23503';
end $$;

create function private.product_category_must_be_active()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare active boolean;
begin
  if new.is_active then
    select is_active into active from public.categories where id = new.category_id for share;
    if active is distinct from true then
      raise exception 'CATEGORY_INACTIVE' using errcode = '22023';
    end if;
  end if;
  return new;
end $$;
create trigger product_category_must_be_active
before insert or update of category_id, is_active on public.products
for each row execute function private.product_category_must_be_active();

revoke execute on function private.product_category_must_be_active() from public, anon, authenticated;
revoke execute on function public.admin_save_category(uuid,text,text,boolean), public.admin_delete_category(uuid)
  from public, anon;
grant execute on function public.admin_save_category(uuid,text,text,boolean), public.admin_delete_category(uuid)
  to authenticated;
