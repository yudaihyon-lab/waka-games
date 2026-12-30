create schema stars_gallery;
revoke all on schema stars_gallery from public;
grant usage on schema stars_gallery to anon;
create table stars_gallery.cards(
 id uuid primary key default gen_random_uuid(),
 owner_hash bytea not null,
 design jsonb not null,
 sparks bigint not null default 0
);
alter table stars_gallery.cards enable row level security;
revoke all on stars_gallery.cards from public,anon,authenticated;

create or replace function stars_gallery.run(pass text, device text, action text, target uuid, design_data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 owner_id bytea;
 answer jsonb;
begin
 if pass is null or length(pass)>64 or encode(sha256(convert_to(pass,'UTF8')),'hex') <> 'GATE_DIGEST' then
  raise insufficient_privilege;
 end if;
 if device is null or device !~ '^[a-f0-9]{64}$' then raise insufficient_privilege; end if;
 owner_id:=sha256(convert_to(device,'UTF8'));
 if action='list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'own',owner_hash=owner_id,'design',design)),'[]'::jsonb)
  into answer from stars_gallery.cards;
  return jsonb_build_object('cards',answer,'sky',(select coalesce(sum(sparks),0) from stars_gallery.cards));
 elsif action='save' then
  if design_data is null or jsonb_typeof(design_data)<>'array' or length(design_data::text)>5600
   or design_data::text !~ '^\[[0-9, ]+\]$' or jsonb_array_length(design_data) not between 31 and 319
   or (jsonb_array_length(design_data)-31)%3<>0 then raise invalid_parameter_value; end if;
  if target is null then
   perform pg_advisory_xact_lock(hashtext(device));
   if (select count(*) from stars_gallery.cards where owner_hash=owner_id)>=30 then raise exception 'limit'; end if;
   insert into stars_gallery.cards(owner_hash,design) values(owner_id,design_data) returning id into target;
  else
   update stars_gallery.cards set design=design_data where id=target and owner_hash=owner_id;
   if not found then raise insufficient_privilege; end if;
  end if;
  return to_jsonb(target);
 elsif action='remove' then
  delete from stars_gallery.cards where id=target and owner_hash=owner_id;
  if not found then raise insufficient_privilege; end if;
  return 'true'::jsonb;
 elsif action='react' then
  update stars_gallery.cards set sparks=sparks+1 where id=target;
  if not found then raise no_data_found; end if;
  return (select to_jsonb(sum(sparks)) from stars_gallery.cards);
 end if;
 raise invalid_parameter_value;
end
$$;
create function public.stars_gallery_v1(pass text,device text,action text,target uuid,design_data jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select stars_gallery.run(pass,device,action,target,design_data)
$$;
revoke execute on function stars_gallery.run(text,text,text,uuid,jsonb),public.stars_gallery_v1(text,text,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function stars_gallery.run(text,text,text,uuid,jsonb),public.stars_gallery_v1(text,text,text,uuid,jsonb) to anon;
notify pgrst,'reload schema';
