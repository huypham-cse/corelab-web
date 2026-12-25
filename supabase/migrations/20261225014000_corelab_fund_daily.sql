-- Public ledger exposes aggregate confirmed totals, never donor identifiers or bank transaction data.
create function public.corelab_fund_daily()
returns table(day date, count bigint, total bigint)
language sql stable security definer set search_path = '' as $$
  select (paid_at at time zone 'Asia/Ho_Chi_Minh')::date as day, count(*), sum(amount)::bigint
    from public.donation_intents
   where paid_at is not null
   group by 1
   order by 1 desc
   limit 30;
$$;
revoke all on function public.corelab_fund_daily() from public;
grant execute on function public.corelab_fund_daily() to anon, authenticated;
