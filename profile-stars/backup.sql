-- Only encrypted owner backups, independent of public.profiles.
begin;
create table public.profile_stars_backups (
  id uuid primary key default gen_random_uuid(),
  owner_digest bytea not null unique default sha256(convert_to(
    current_setting('request.headers', true)::jsonb ->> 'x-stars-key','UTF8')),
  payload text not null check (length(payload) between 40 and 350000
    and payload ~ '^[a-zA-Z0-9_-]+$'),
  created_at timestamptz not null default now()
);
alter table public.profile_stars_backups enable row level security;
revoke all on public.profile_stars_backups from public, anon, authenticated;
grant select (id, payload, created_at), insert (payload), delete on public.profile_stars_backups to anon;
create policy stars_key on public.profile_stars_backups for all to anon
  using (
    (current_setting('request.headers', true)::jsonb ->> 'x-stars-key') ~ '^[a-f0-9]{64}$'
    and owner_digest = sha256(convert_to(
      current_setting('request.headers', true)::jsonb ->> 'x-stars-key','UTF8'))
  );
notify pgrst, 'reload schema';
commit;
