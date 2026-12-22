create table public.corelab_edge_limits (
  scope text not null,
  bucket date not null,
  used integer not null,
  primary key (scope, bucket)
);

alter table public.corelab_edge_limits enable row level security;
revoke all on public.corelab_edge_limits from public, anon, authenticated;
grant select, insert, update, delete on public.corelab_edge_limits to service_role;

create function public.take_corelab_quota(p_scope text, p_limit integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  delete from public.corelab_edge_limits where bucket < current_date - 2;
  insert into public.corelab_edge_limits (scope, bucket, used)
  values (p_scope, current_date, 1)
  on conflict (scope, bucket) do update
  set used = corelab_edge_limits.used + 1
  where corelab_edge_limits.used < p_limit;
  return found;
end;
$$;

revoke all on function public.take_corelab_quota(text, integer) from public, anon, authenticated;
grant execute on function public.take_corelab_quota(text, integer) to service_role;
