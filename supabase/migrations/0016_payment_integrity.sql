alter table public.orders add column proof_upload_id uuid not null default gen_random_uuid();
alter table public.payment_proofs add column merchant_reference text
  constraint payment_proofs_merchant_reference_format
  check (merchant_reference ~ '^[A-Z0-9][A-Z0-9._/-]{2,99}$');

create unique index payment_proofs_merchant_reference_idx
  on public.payment_proofs (merchant_reference) where merchant_reference is not null;

create function private.proof_path(p_order public.orders) returns text
language sql immutable strict
set search_path = ''
as $$
  select p_order.order_number || '/' || p_order.access_token || '/' || p_order.proof_upload_id;
$$;

create function public.get_payment_upload_path(p_order_number text, p_access_token text)
returns text
language sql stable security definer
set search_path = ''
as $$
  select private.proof_path(o) from public.orders o
  where o.order_number = p_order_number and o.access_token = p_access_token;
$$;

revoke execute on function public.get_payment_upload_path(text, text) from public;
grant execute on function public.get_payment_upload_path(text, text) to anon, authenticated;

create function private.proof_path_can_upload(p_name text) returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.orders o
    where o.order_number = split_part(p_name, '/', 1)
      and p_name = private.proof_path(o)
      and o.order_status = 'PENDING'
      and o.payment_status in ('UNPAID', 'REJECTED')
      and o.payment_due_at > now()
  );
$$;

revoke execute on function private.proof_path_can_upload(text) from public;
grant execute on function private.proof_path_can_upload(text) to anon, authenticated;

do $$
begin
  if to_regclass('storage.objects') is not null then
    alter policy proofs_insert_owner on storage.objects
      with check (bucket_id = 'payment-proofs' and private.proof_path_can_upload(name));
    drop policy proofs_admin_all on storage.objects;
    create policy proofs_admin_read on storage.objects
      for select to authenticated
      using (bucket_id = 'payment-proofs' and (select private.is_admin()));
  end if;
end;
$$;

drop function public.submit_payment_proof(text, text, text, text, integer);
create function public.submit_payment_proof(
  p_order_number text, p_access_token text, p_storage_path text
) returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_size text;
  v_mime text;
begin
  select * into v_order from public.orders
    where order_number = p_order_number and access_token = p_access_token for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'INVALID_TOKEN');
  end if;

  -- A lost response can be replayed even after the admin reviewed this proof.
  if exists (select 1 from public.payment_proofs where order_id = v_order.id
      and storage_path = p_storage_path) then
    return jsonb_build_object('ok', true, 'existing', true);
  end if;

  if p_storage_path is distinct from private.proof_path(v_order) then
    return jsonb_build_object('ok', false, 'code', 'INVALID_PATH');
  end if;
  if v_order.order_status <> 'PENDING'
     or v_order.payment_status not in ('UNPAID', 'REJECTED')
     or v_order.payment_due_at <= clock_timestamp() then
    return jsonb_build_object('ok', false, 'code', 'INVALID_STATE');
  end if;
  if to_regclass('storage.objects') is null then
    return jsonb_build_object('ok', false, 'code', 'PROOF_MISSING');
  end if;

  select metadata ->> 'mimetype', metadata ->> 'size' into v_mime, v_size
  from storage.objects where bucket_id = 'payment-proofs' and name = p_storage_path;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'PROOF_MISSING');
  end if;
  if v_mime is null or v_mime not in ('image/jpeg', 'image/png', 'image/webp') then
    return jsonb_build_object('ok', false, 'code', 'INVALID_FILE_TYPE');
  end if;
  if v_size is null or v_size !~ '^[1-9][0-9]{0,6}$' then
    return jsonb_build_object('ok', false, 'code', 'INVALID_FILE_SIZE');
  end if;
  if v_size::integer > 5242880 then
    return jsonb_build_object('ok', false, 'code', 'INVALID_FILE_SIZE');
  end if;

  insert into public.payment_proofs (order_id, storage_path, mime_type, size_bytes)
  values (v_order.id, p_storage_path, v_mime, v_size::integer);
  update public.orders set payment_status = 'WAITING_VERIFICATION', updated_at = now()
    where id = v_order.id;

  return jsonb_build_object('ok', true, 'existing', false);
end;
$$;

revoke execute on function public.submit_payment_proof(text, text, text) from public;
grant execute on function public.submit_payment_proof(text, text, text) to anon, authenticated;

drop function public.admin_verify_payment(uuid, boolean, text);
create function public.admin_verify_payment(
  p_order_id uuid, p_proof_id uuid, p_approve boolean, p_note text,
  p_merchant_reference text, p_merchant_amount integer
) returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_proof public.payment_proofs%rowtype;
  v_note text := nullif(btrim(p_note), '');
  v_reference text := nullif(upper(btrim(p_merchant_reference)), '');
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
  end if;
  select * into v_proof from public.payment_proofs where id = p_proof_id and order_id = p_order_id;
  if not found or v_order.order_status <> 'PENDING'
     or v_order.payment_status <> 'WAITING_VERIFICATION' or v_proof.status <> 'PENDING'
     or p_approve is null then
    return jsonb_build_object('ok', false, 'code', 'STALE_PROOF');
  end if;
  if char_length(v_note) > 500 then
    return jsonb_build_object('ok', false, 'code', 'NOTE_TOO_LONG');
  end if;

  if p_approve then
    if v_reference is null or v_reference !~ '^[A-Z0-9][A-Z0-9._/-]{2,99}$'
       or p_merchant_amount is distinct from v_order.total then
      return jsonb_build_object('ok', false, 'code', 'INVALID_MERCHANT_PAYMENT');
    end if;
    if to_regclass('storage.objects') is null then
      return jsonb_build_object('ok', false, 'code', 'PROOF_MISSING');
    end if;
    if not exists (select 1 from storage.objects where bucket_id = 'payment-proofs'
        and name = v_proof.storage_path) then
      return jsonb_build_object('ok', false, 'code', 'PROOF_MISSING');
    end if;
    begin
      update public.payment_proofs
      set status = 'ACCEPTED', merchant_reference = v_reference,
          reviewed_at = now(), reviewed_by = (select auth.uid())
      where id = p_proof_id;
    exception when unique_violation then
      return jsonb_build_object('ok', false, 'code', 'DUPLICATE_MERCHANT_PAYMENT');
    end;
    update public.orders
    set payment_status = 'PAID', order_status = 'CONFIRMED', verified_at = now(),
        verified_by = (select auth.uid()), admin_note = coalesce(v_note, admin_note), updated_at = now()
    where id = p_order_id;
  else
    if v_note is null or char_length(v_note) < 3 then
      return jsonb_build_object('ok', false, 'code', 'REASON_REQUIRED');
    end if;
    update public.payment_proofs
    set status = 'REJECTED', rejection_reason = v_note,
        reviewed_at = now(), reviewed_by = (select auth.uid())
    where id = p_proof_id;
    update public.orders
    set payment_status = 'REJECTED', admin_note = v_note,
        proof_upload_id = gen_random_uuid(), payment_due_at = now() + interval '24 hours', updated_at = now()
    where id = p_order_id;
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.admin_verify_payment(uuid, uuid, boolean, text, text, integer) from public, anon;
grant execute on function public.admin_verify_payment(uuid, uuid, boolean, text, text, integer) to authenticated;
