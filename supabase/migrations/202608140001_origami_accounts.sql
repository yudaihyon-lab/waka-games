-- Only the Edge Function can look up usernames and consume recovery codes.
create table public.origami_accounts (
  username text primary key,
  uid uuid unique not null references auth.users(id) on delete cascade,
  recovery_hash text not null
);
alter table public.origami_accounts enable row level security;
revoke all on public.origami_accounts from public, anon, authenticated;
grant select,insert,update on public.origami_accounts to service_role;

create table public.origami_limits (
  bucket text primary key, hits integer not null, until_at timestamptz not null
);
alter table public.origami_limits enable row level security;
revoke all on public.origami_limits from public, anon, authenticated;
grant all on public.origami_limits to service_role;
create function public.origami_check_quota(k text, cap integer) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
  delete from public.origami_limits where until_at < now();
  insert into public.origami_limits as t values(k,1,now()+interval '10 minutes')
  on conflict(bucket) do update set hits=t.hits+1 returning hits into n;
  return n <= cap;
end $$;
revoke all on function public.origami_check_quota(text,integer) from public, anon, authenticated;
grant execute on function public.origami_check_quota(text,integer) to service_role;
