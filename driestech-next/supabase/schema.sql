-- DriesTech site database: leads, meetings, DRIX chats, dashboard login.
-- Tables live in the private schema "app" (not reachable through the public API).
-- The website server calls the functions below and must pass SITE_SECRET; the browser never talks to the database.
create schema if not exists app;
revoke all on schema app from public, anon, authenticated;
create extension if not exists pgcrypto with schema extensions;

create table app.config (
  id boolean primary key default true check (id),
  secret_hash text not null,
  days int[] not null default '{1,2,3,4,5,6}',      -- 1 = Monday .. 7 = Sunday
  start_min int not null default 660,               -- 11:00, Pakistan time
  end_min int not null default 1140,                -- 19:00
  slot_min int not null default 30,
  notice_hours int not null default 3,
  horizon_days int not null default 14,
  check (start_min >= 0 and end_min <= 1440 and start_min < end_min and slot_min between 15 and 120)
);
create table app.admins (id int generated always as identity primary key, username text unique not null, pass_hash text not null, name text not null);
create table app.sessions (token_hash text primary key, admin_id int not null references app.admins on delete cascade, expires_at timestamptz not null);
create index on app.sessions (admin_id);
create table app.hits (bucket text not null, who text not null, at timestamptz not null default now());
create index on app.hits (bucket, who, at);
create table app.leads (
  id bigint generated always as identity primary key, created_at timestamptz not null default now(),
  source text not null check (source in ('form', 'builder', 'drix')),
  name text not null, contact text not null, company text, need text, details jsonb not null default '{}',
  status text not null default 'new' check (status in ('new', 'contacted', 'won', 'lost'))
);
create index on app.leads (created_at desc);
create table app.meetings (
  id bigint generated always as identity primary key, created_at timestamptz not null default now(),
  starts_at timestamptz not null, minutes int not null, name text not null, contact text not null, topic text,
  source text not null default 'drix', status text not null default 'booked' check (status in ('booked', 'done', 'cancelled'))
);
create unique index one_meeting_per_slot on app.meetings (starts_at) where status <> 'cancelled';
create table app.chats (
  id uuid primary key, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  page text, messages jsonb not null default '[]'
);
create index on app.chats (updated_at desc);
alter table app.config enable row level security;   alter table app.admins enable row level security;
alter table app.sessions enable row level security; alter table app.hits enable row level security;
alter table app.leads enable row level security;    alter table app.meetings enable row level security;
alter table app.chats enable row level security;

create function app.guard(p_secret text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from app.config where secret_hash = encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end $$;

create function app.admin_of(p_token text) returns int language sql stable security definer set search_path = '' as $$
  select admin_id from app.sessions where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex') and expires_at > now()
$$;

-- counts one hit and says whether the visitor is still under the limit
create function public.web_limit(p_secret text, p_bucket text, p_who text, p_max int, p_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform app.guard(p_secret);
  if random() < 0.02 then delete from app.hits where at < now() - interval '2 days'; end if;
  select count(*) into n from app.hits where bucket = p_bucket and who = p_who and at > now() - make_interval(secs => p_seconds);
  if n >= p_max then return false; end if;
  insert into app.hits (bucket, who) values (p_bucket, p_who);
  return true;
end $$;

create function public.web_lead(p_secret text, p jsonb) returns bigint language plpgsql security definer set search_path = '' as $$
declare v bigint;
begin
  perform app.guard(p_secret);
  insert into app.leads (source, name, contact, company, need, details)
  values (p->>'source', left(p->>'name', 120), left(p->>'contact', 200), left(p->>'company', 160), left(p->>'need', 4000), coalesce(p->'details', '{}'))
  returning id into v;
  return v;
end $$;

create function app.free_slots() returns setof timestamptz language sql stable security definer set search_path = '' as $$
  select s.at from app.config c
  cross join lateral generate_series(0, c.horizon_days) d
  cross join lateral generate_series(c.start_min, c.end_min - c.slot_min, c.slot_min) m
  cross join lateral (select (((now() at time zone 'Asia/Karachi')::date + d)::timestamp + make_interval(mins => m)) at time zone 'Asia/Karachi' as at) s
  where extract(isodow from s.at at time zone 'Asia/Karachi')::int = any (c.days)
    and s.at > now() + make_interval(hours => c.notice_hours)
    and not exists (select 1 from app.meetings x where x.status <> 'cancelled' and x.starts_at < s.at + make_interval(mins => c.slot_min) and x.starts_at + make_interval(mins => x.minutes) > s.at)
  order by 1
$$;

create function public.web_slots(p_secret text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform app.guard(p_secret);
  return coalesce((select jsonb_agg(s) from app.free_slots() s), '[]');
end $$;

create function public.web_book(p_secret text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_at timestamptz := (p->>'starts_at')::timestamptz; v_id bigint;
begin
  perform app.guard(p_secret);
  perform pg_advisory_xact_lock(4711); -- one booking at a time, so two visitors can never take the same slot
  if not exists (select 1 from app.free_slots() s where s = v_at) then return jsonb_build_object('error', 'taken'); end if;
  insert into app.meetings (starts_at, minutes, name, contact, topic, source)
  values (v_at, (select slot_min from app.config), left(p->>'name', 120), left(p->>'contact', 200), left(p->>'topic', 1000), coalesce(p->>'source', 'drix')) returning id into v_id;
  return jsonb_build_object('id', v_id, 'starts_at', v_at, 'minutes', (select slot_min from app.config));
end $$;

create function public.web_chat(p_secret text, p_id uuid, p_page text, p_messages jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform app.guard(p_secret);
  insert into app.chats (id, page, messages) values (p_id, left(p_page, 200), p_messages)
  on conflict (id) do update set updated_at = now(),
    messages = case when jsonb_array_length(app.chats.messages) < 200 then app.chats.messages || excluded.messages else app.chats.messages end;
end $$;

create function public.admin_login(p_secret text, p_user text, p_pass text, p_ip text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a app.admins; t text;
begin
  perform app.guard(p_secret);
  if (select count(*) from app.hits where bucket = 'login-fail' and who = p_ip and at > now() - interval '15 minutes') >= 5
     or (select count(*) from app.hits where bucket = 'login-fail' and at > now() - interval '1 hour') >= 40 then
    return jsonb_build_object('error', 'locked');
  end if;
  select * into a from app.admins where username = lower(trim(p_user));
  if a.id is null or a.pass_hash <> extensions.crypt(p_pass, a.pass_hash) then
    insert into app.hits (bucket, who) values ('login-fail', p_ip);
    return jsonb_build_object('error', 'wrong');
  end if;
  delete from app.sessions where expires_at < now();
  t := encode(extensions.gen_random_bytes(32), 'hex');
  insert into app.sessions values (encode(extensions.digest(t, 'sha256'), 'hex'), a.id, now() + interval '7 days');
  return jsonb_build_object('token', t);
end $$;

create function public.admin_logout(p_secret text, p_token text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform app.guard(p_secret);
  delete from app.sessions where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
end $$;

create function public.admin_data(p_secret text, p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_admin int;
begin
  perform app.guard(p_secret);
  v_admin := app.admin_of(p_token);
  if v_admin is null then return null; end if;
  return jsonb_build_object(
    'name', (select name from app.admins where id = v_admin),
    'leads', coalesce((select jsonb_agg(to_jsonb(l) order by l.created_at desc) from (select * from app.leads order by created_at desc limit 300) l), '[]'),
    'meetings', coalesce((select jsonb_agg(to_jsonb(m) order by m.starts_at) from (select * from app.meetings where starts_at > now() - interval '60 days' order by starts_at limit 400) m), '[]'),
    'chats', coalesce((select jsonb_agg(to_jsonb(c) order by c.updated_at desc) from (select * from app.chats order by updated_at desc limit 100) c), '[]'),
    'chats_week', (select count(*) from app.chats where created_at > now() - interval '7 days'),
    'settings', (select jsonb_build_object('days', days, 'start_min', start_min, 'end_min', end_min, 'slot_min', slot_min) from app.config));
end $$;

create function public.admin_update(p_secret text, p_token text, p_kind text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_admin int; v_id text := p->>'id';
begin
  perform app.guard(p_secret);
  v_admin := app.admin_of(p_token);
  if v_admin is null then return null; end if;
  case p_kind
    when 'lead' then update app.leads set status = p->>'status' where id = v_id::bigint;
    when 'meeting' then update app.meetings set status = p->>'status' where id = v_id::bigint;
    when 'delete-lead' then delete from app.leads where id = v_id::bigint;
    when 'delete-chat' then delete from app.chats where id = v_id::uuid;
    when 'settings' then
      update app.config set days = array(select jsonb_array_elements_text(p->'days')::int), start_min = (p->>'start_min')::int, end_min = (p->>'end_min')::int, slot_min = (p->>'slot_min')::int where id;
    when 'password' then
      if not exists (select 1 from app.admins where id = v_admin and pass_hash = extensions.crypt(p->>'old', pass_hash)) then return jsonb_build_object('error', 'wrong'); end if;
      if length(p->>'new') < 8 then return jsonb_build_object('error', 'short'); end if;
      update app.admins set pass_hash = extensions.crypt(p->>'new', extensions.gen_salt('bf', 10)) where id = v_admin;
      delete from app.sessions where admin_id = v_admin and token_hash <> encode(extensions.digest(p_token, 'sha256'), 'hex');
    else return jsonb_build_object('error', 'unknown');
  end case;
  return jsonb_build_object('ok', true);
exception when unique_violation then return jsonb_build_object('error', 'taken');
end $$;

revoke execute on all functions in schema app from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['web_limit(text,text,text,int,int)', 'web_lead(text,jsonb)', 'web_slots(text)', 'web_book(text,jsonb)', 'web_chat(text,uuid,text,jsonb)',
    'admin_login(text,text,text,text)', 'admin_logout(text,text)', 'admin_data(text,text)', 'admin_update(text,text,text,jsonb)'] loop
    execute format('revoke execute on function public.%s from public, authenticated', f);
    execute format('grant execute on function public.%s to anon', f);
  end loop;
end $$;

-- Then, once, in the SQL editor (never commit real values):
--   insert into app.config (secret_hash) values (encode(extensions.digest('<SITE_SECRET>', 'sha256'), 'hex'));
--   insert into app.admins (username, pass_hash, name) values ('<user>', extensions.crypt('<password>', extensions.gen_salt('bf', 10)), '<Name>');
