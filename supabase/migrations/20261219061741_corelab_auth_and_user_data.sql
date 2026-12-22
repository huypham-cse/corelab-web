-- CoreLab authentication profiles and private user data.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[a-zA-Z0-9_]{3,30}$'),
  full_name text not null check (char_length(full_name) between 2 and 120),
  created_at timestamptz not null default now()
);
create unique index profiles_username_unique on public.profiles (lower(username));
alter table public.profiles enable row level security;
create policy "Read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
revoke all on public.profiles from anon;
revoke all on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, username) on public.profiles to authenticated;

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, full_name)
  values (new.id, new.raw_user_meta_data->>'username', trim(new.raw_user_meta_data->>'full_name'));
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.lab_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  prompt text not null check (char_length(prompt) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index lab_sessions_user_created on public.lab_sessions(user_id, created_at desc);
alter table public.lab_sessions enable row level security;
create policy "Read own lab sessions" on public.lab_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own lab sessions" on public.lab_sessions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Delete own lab sessions" on public.lab_sessions for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.lab_sessions from anon;
revoke all on public.lab_sessions from authenticated;
grant select, insert, delete on public.lab_sessions to authenticated;

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254),
  message text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index contact_messages_user_created on public.contact_messages(user_id, created_at desc);
alter table public.contact_messages enable row level security;
create policy "Send own contact message" on public.contact_messages for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Read own contact messages" on public.contact_messages for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.contact_messages from anon;
revoke all on public.contact_messages from authenticated;
grant select, insert on public.contact_messages to authenticated;
