create table public.donation_intents (
  id uuid primary key,
  code text not null unique check (code ~ '^CL[A-F0-9]{16}$'),
  amount integer not null check (amount between 1000 and 1000000000),
  donor_name text not null check (char_length(donor_name) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254),
  anonymous boolean not null default false,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  casso_id text unique,
  check ((paid_at is null) = (casso_id is null))
);

alter table public.donation_intents enable row level security;
revoke all on public.donation_intents from public, anon, authenticated;
grant select (id, code, amount, created_at, paid_at) on public.donation_intents to authenticated;
grant select, insert, update on public.donation_intents to service_role;
create policy "Read own donation history" on public.donation_intents for select to authenticated using ((select auth.uid()) = user_id);
create index donation_intents_user_created_idx on public.donation_intents (user_id, created_at desc);

create function public.confirm_corelab_donation(p_code text, p_amount integer, p_casso_id text)
returns boolean language plpgsql set search_path = '' as $$
begin
  update public.donation_intents
     set paid_at = now(), casso_id = p_casso_id
   where code = p_code and amount = p_amount and paid_at is null;
  return found;
exception when unique_violation then
  return false;
end;
$$;
revoke all on function public.confirm_corelab_donation(text, integer, text) from public, anon, authenticated;
grant execute on function public.confirm_corelab_donation(text, integer, text) to service_role;

create function public.corelab_fund_total()
returns table(total bigint, count bigint)
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(amount), 0), count(*) from public.donation_intents where paid_at is not null;
$$;
revoke all on function public.corelab_fund_total() from public;
grant execute on function public.corelab_fund_total() to anon, authenticated;
