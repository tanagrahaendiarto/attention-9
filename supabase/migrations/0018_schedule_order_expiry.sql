do $$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    raise notice 'pg_cron unavailable; admin can still run expiry batches';
    return;
  end if;

  create extension if not exists pg_cron;
  perform cron.schedule('attention-expire-unpaid-orders', '* * * * *', $job$
    select private.expire_unpaid_orders_batch();
    delete from private.checkout_rate_limits where window_started_at < now() - interval '1 hour';
  $job$);
  perform cron.schedule('attention-prune-expiry-history', '7 2 * * *', $job$
    delete from cron.job_run_details d
    using cron.job j
    where d.jobid = j.jobid
      and j.jobname in ('attention-expire-unpaid-orders', 'attention-prune-expiry-history')
      and d.end_time < now() - interval '7 days';
  $job$);
end;
$$;
