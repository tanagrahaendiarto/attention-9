-- Jalankan hanya pada project uji terisolasi setelah migrasi 0022.
begin;
do $$
begin
  assert exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'product_images_admin_update'
      and cmd = 'UPDATE' and roles = array['authenticated']::name[]
      and qual like '%is_admin%' and with_check like '%is_admin%'
      and qual like '%product-images%' and with_check like '%product-images%'
  ), 'policy UPDATE foto admin tidak ditemukan atau tidak terbatas';
end $$;
rollback;
