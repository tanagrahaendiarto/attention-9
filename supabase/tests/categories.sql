-- Jalankan hanya pada database uji lokal yang terisolasi; seluruh data di-rollback.
begin;
do $$
declare
  admin uuid := gen_random_uuid();
  category uuid;
  product uuid := gen_random_uuid();
begin
  insert into auth.users(id,email) values (admin, 'kategori@attention.test');
  insert into public.admin_users(user_id,name) values (admin,'Admin Uji');
  assert not has_function_privilege('anon','public.admin_save_category(uuid,text,text,boolean)','EXECUTE');
  perform set_config('request.jwt.claims', '{}', true);
  begin
    perform public.admin_save_category(null,'Kategori Uji','kategori-uji',true);
    raise exception 'expected FORBIDDEN';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claims', json_build_object('sub',admin)::text, true);
  category := public.admin_save_category(null,'Kategori Uji','kategori-uji',true);
  perform public.admin_save_category(category,'Kategori Baru','kategori-baru',true);
  assert (select name from public.categories where id=category) = 'Kategori Baru';
  insert into public.products(id,slug,name,category_id,price,stock,image_url)
    values (product,'produk-kategori-uji','Produk Uji',category,1,1,'product-images/test.webp');
  begin
    perform public.admin_save_category(category,'Kategori Baru','kategori-baru',false);
    raise exception 'expected CATEGORY_HAS_ACTIVE_PRODUCTS';
  exception when sqlstate '22023' then
    assert sqlerrm = 'CATEGORY_HAS_ACTIVE_PRODUCTS';
  end;
  begin
    perform public.admin_delete_category(category);
    raise exception 'expected CATEGORY_IN_USE';
  exception when foreign_key_violation then
    assert sqlerrm = 'CATEGORY_IN_USE';
  end;
  update public.products set is_active=false where id=product;
  perform public.admin_save_category(category,'Kategori Baru','kategori-baru',false);
  begin
    update public.products set is_active=true where id=product;
    raise exception 'expected CATEGORY_INACTIVE';
  exception when sqlstate '22023' then
    assert sqlerrm = 'CATEGORY_INACTIVE';
  end;
  delete from public.products where id=product;
  assert public.admin_delete_category(category);
end $$;
rollback;
