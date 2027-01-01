create schema if not exists origami_private;
revoke all on schema origami_private from public, anon, authenticated;
create table origami_private.owner_account (
 singleton boolean primary key default true check(singleton),
 uid uuid not null unique references public.origami_accounts(uid) on delete restrict
);
create table origami_private.vip (
 uid uuid primary key references public.origami_accounts(uid) on delete cascade,
 granted_at timestamptz not null default now()
);
create table origami_private.builds (
 game text primary key, material text not null check(length(material)=64)
);
alter table origami_private.owner_account enable row level security;
alter table origami_private.vip enable row level security;
alter table origami_private.builds enable row level security;
revoke all on all tables in schema origami_private from public, anon, authenticated;

create function public.origami_access() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('uid',auth.uid(),'role',case
 when exists(select from origami_private.owner_account where uid=auth.uid()) then 'master'
 when exists(select from origami_private.vip where uid=auth.uid()) then 'vip'
 else 'member' end)
$$;

create function public.origami_build(game_name text) returns text
language sql stable security definer set search_path='' as $$
 select material from origami_private.builds where game=game_name
 and (public.origami_access()->>'role') in ('master','vip')
$$;

create function public.origami_vip(operation text,target_name text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 if not exists(select from origami_private.owner_account where uid=auth.uid()) then
  raise insufficient_privilege;
 end if;
 if operation in ('grant','revoke') then
  select uid into target from public.origami_accounts where username=target_name for share;
  if target is null then return '{"error":"missing"}'::jsonb; end if;
  if target=auth.uid() then return '{"error":"self"}'::jsonb; end if;
  if operation='grant' then
   insert into origami_private.vip(uid) values(target) on conflict do nothing;
  else
   delete from origami_private.vip where uid=target;
  end if;
 elsif operation is distinct from 'list' then raise invalid_parameter_value;
 end if;
 return jsonb_build_object('names',coalesce((select jsonb_agg(a.username order by v.granted_at desc)
 from origami_private.vip v join public.origami_accounts a using(uid)),'[]'::jsonb));
end $$;
revoke all on function public.origami_access(),public.origami_build(text),public.origami_vip(text,text) from public,anon;
grant execute on function public.origami_access(),public.origami_build(text),public.origami_vip(text,text) to authenticated;
