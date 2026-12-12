-- Pemeriksaan setelah target Attention diverifikasi. Tidak mengubah data.
-- Hasil tetap perlu dianalisis bersama pengujian RLS dan Storage API.
begin read only;

select name, default_version, installed_version
from pg_available_extensions
where name in ('pgcrypto', 'pg_trgm', 'pg_cron')
order by name;

select n.nspname as schema_name, c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('categories', 'products', 'orders', 'order_items',
    'payment_proofs', 'admin_users', 'order_number_counters')
order by c.relname;

select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id in ('payment-proofs', 'product-images')
order by id;

select policyname, cmd, roles
from pg_policies
where schemaname = 'storage' and tablename = 'objects'
  and (policyname like 'proofs_%' or policyname like 'product_images_%')
order by policyname;

select
  has_function_privilege('anon', 'public.place_order(uuid,text,text,text,text,text,jsonb,text)', 'EXECUTE') as anon_checkout,
  has_function_privilege('authenticated', 'public.place_order(uuid,text,text,text,text,text,jsonb,text)', 'EXECUTE') as authenticated_checkout,
  has_function_privilege('service_role', 'public.place_order(uuid,text,text,text,text,text,jsonb,text)', 'EXECUTE') as service_checkout,
  has_function_privilege('anon', 'public.admin_save_category(uuid,text,text,boolean)', 'EXECUTE') as anon_category_write,
  has_table_privilege('anon', 'public.orders', 'SELECT') as anon_orders_select;

rollback;
