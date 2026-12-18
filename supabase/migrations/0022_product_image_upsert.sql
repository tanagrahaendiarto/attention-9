-- Existing upload uses upsert on content-addressed paths, which needs UPDATE.
do $$
begin
  if to_regclass('storage.objects') is null then
    raise exception 'storage.objects is required for product image policies';
  end if;
  create policy product_images_admin_update on storage.objects
    for update to authenticated
    using (
      bucket_id = 'product-images' and (select private.is_admin())
      and name ~ '^[0-9a-f-]{36}/[0-9a-f]{64}\.(webp|jpg|png)$'
    )
    with check (
      bucket_id = 'product-images' and (select private.is_admin())
      and name ~ '^[0-9a-f-]{36}/[0-9a-f]{64}\.(webp|jpg|png)$'
    );
end $$;
