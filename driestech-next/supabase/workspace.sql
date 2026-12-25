-- DriesTech workspace, part 1: roles, people, teams, projects, sprints, tasks and daily work.
-- Run after schema.sql. Same rules: private schema "app", only the website server can call the public functions.
create function app.perms() returns text[] language sql immutable set search_path = '' as $$
  select array['projects.all','projects.manage','sprints.manage','tasks.create','tasks.assign','tasks.edit','tasks.delete','people.see','leave.approve',
    'notices.post','docs.edit','website','website.edit','team.manage','roles.manage','activity','settings']
$$;
create table app.roles (
  id int generated always as identity primary key, name text unique not null check (length(name) between 2 and 40),
  perms text[] not null default '{}' check (perms <@ app.perms()), locked boolean not null default false
);
insert into app.roles (name, perms, locked) values
  ('Owner', app.perms(), true),
  ('Admin', app.perms(), false),
  ('Manager', '{projects.all,projects.manage,sprints.manage,tasks.create,tasks.assign,tasks.edit,tasks.delete,people.see,leave.approve,notices.post,docs.edit,website,website.edit}', false),
  ('Team lead', '{sprints.manage,tasks.create,tasks.assign,tasks.edit,tasks.delete,docs.edit}', false),
  ('Member', '{tasks.create,tasks.assign,docs.edit}', false),
  ('Sales', '{tasks.create,docs.edit,website,website.edit}', false),
  ('Viewer', '{}', false);

create table app.teams (id int generated always as identity primary key, name text unique not null check (length(name) between 2 and 60), lead_id int references app.admins on delete set null);
-- app.admins holds every person who can sign in
alter table app.admins
  add column role_id int references app.roles, add column team_id int references app.teams on delete set null,
  add column manager_id int references app.admins on delete set null, add column title text, add column email text,
  add column timezone text not null default 'Asia/Karachi', add column active boolean not null default true,
  add column joined boolean not null default true, add column seen_at timestamptz, add column created_at timestamptz not null default now();
update app.admins set role_id = (select id from app.roles where name = 'Owner');
alter table app.admins alter column role_id set not null;
create index on app.admins (role_id); create index on app.admins (team_id); create index on app.admins (manager_id); create index on app.teams (lead_id);

create table app.invites (token_hash text primary key, user_id int not null unique references app.admins on delete cascade, expires_at timestamptz not null);

create table app.projects (
  id int generated always as identity primary key, key text unique not null check (key ~ '^[A-Z][A-Z0-9]{1,5}$'), name text not null check (length(name) between 2 and 100),
  client text, about text, status text not null default 'active' check (status in ('active','paused','done')), color int not null default 0 check (color between 0 and 5),
  lead_id int references app.admins on delete set null, due date, next_no int not null default 1, created_at timestamptz not null default now()
);
create index on app.projects (lead_id);
create table app.project_members (project_id int references app.projects on delete cascade, user_id int references app.admins on delete cascade, primary key (project_id, user_id));
create index on app.project_members (user_id);
create table app.sprints (
  id int generated always as identity primary key, project_id int not null references app.projects on delete cascade, name text not null check (length(name) between 1 and 80),
  goal text, starts date not null, ends date not null, status text not null default 'planned' check (status in ('planned','active','done')),
  points_planned int, points_done int, closed_at timestamptz, check (ends >= starts)
);
create index on app.sprints (project_id);
create unique index one_active_sprint on app.sprints (project_id) where status = 'active';
create table app.tasks (
  id bigint generated always as identity primary key, project_id int not null references app.projects on delete cascade, no int not null,
  title text not null check (length(title) between 1 and 200), about text, kind text not null default 'task' check (kind in ('task','story','bug')),
  status text not null default 'todo' check (status in ('todo','doing','review','done')), priority int not null default 2 check (priority between 0 and 3),
  points int check (points between 0 and 100), assignee_id int references app.admins on delete set null, creator_id int references app.admins on delete set null,
  sprint_id int references app.sprints on delete set null, due date, pos double precision not null default 0, checklist jsonb not null default '[]',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), done_at timestamptz, unique (project_id, no)
);
create index on app.tasks (assignee_id); create index on app.tasks (creator_id); create index on app.tasks (sprint_id);
create table app.comments (id bigint generated always as identity primary key, task_id bigint not null references app.tasks on delete cascade, user_id int references app.admins on delete set null, body text not null check (length(body) between 1 and 4000), at timestamptz not null default now());
create index on app.comments (task_id); create index on app.comments (user_id);
create table app.time_logs (id bigint generated always as identity primary key, task_id bigint not null references app.tasks on delete cascade, user_id int not null references app.admins on delete cascade, day date not null, minutes int not null check (minutes between 1 and 1440), note text, at timestamptz not null default now());
create index on app.time_logs (task_id); create index on app.time_logs (user_id, day);
create table app.standups (user_id int references app.admins on delete cascade, day date, did text, plan text, blocked text, at timestamptz not null default now(), primary key (user_id, day));
create index on app.standups (day);
create table app.leave (
  id bigint generated always as identity primary key, user_id int not null references app.admins on delete cascade, starts date not null, ends date not null,
  kind text not null default 'holiday' check (kind in ('holiday','sick','other')), note text, status text not null default 'asked' check (status in ('asked','approved','refused')),
  decided_by int references app.admins on delete set null, at timestamptz not null default now(), check (ends >= starts and ends - starts <= 120)
);
create index on app.leave (user_id); create index on app.leave (decided_by);
create table app.notices (id bigint generated always as identity primary key, user_id int references app.admins on delete set null, title text not null check (length(title) between 1 and 160), body text, at timestamptz not null default now());
create index on app.notices (user_id);
create table app.docs (id bigint generated always as identity primary key, title text not null check (length(title) between 1 and 160), body text not null default '', project_id int references app.projects on delete cascade, updated_by int references app.admins on delete set null, updated_at timestamptz not null default now());
create index on app.docs (project_id); create index on app.docs (updated_by);
create table app.notes (id bigint generated always as identity primary key, user_id int not null references app.admins on delete cascade, by_id int references app.admins on delete set null, text text not null, task_id bigint references app.tasks on delete cascade, at timestamptz not null default now(), read boolean not null default false);
create index on app.notes (user_id, at desc); create index on app.notes (task_id); create index on app.notes (by_id);
create table app.log (id bigint generated always as identity primary key, at timestamptz not null default now(), user_id int references app.admins on delete set null, what text not null, project_id int references app.projects on delete cascade, task_id bigint references app.tasks on delete set null);
create index on app.log (at desc); create index on app.log (task_id); create index on app.log (project_id); create index on app.log (user_id);

do $$ declare t text; begin
  foreach t in array array['roles','teams','invites','projects','project_members','sprints','tasks','comments','time_logs','standups','leave','notices','docs','notes','log'] loop
    execute format('alter table app.%I enable row level security', t);
  end loop;
end $$;

/* ---- who may do what ---- */
-- a person who was switched off has no session, whatever cookie they hold
create or replace function app.admin_of(p_token text) returns int language sql stable security definer set search_path = '' as $$
  select s.admin_id from app.sessions s join app.admins a on a.id = s.admin_id
  where s.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex') and s.expires_at > now() and a.active
$$;
create function app.is_owner(u int) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from app.admins a join app.roles r on r.id = a.role_id where a.id = u and a.active and r.locked)
$$;
create function app.can(u int, perm text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from app.admins a join app.roles r on r.id = a.role_id where a.id = u and a.active and (r.locked or perm = any (r.perms)))
$$;
create function app.need(u int, perm text) returns void language plpgsql stable security definer set search_path = '' as $$
begin if not app.can(u, perm) then raise exception 'Your role does not allow that.' using errcode = 'DT001'; end if; end $$;
create function app.sees(u int, p_project int) returns boolean language sql stable security definer set search_path = '' as $$
  select app.can(u, 'projects.all') or exists (select 1 from app.project_members m join app.admins a on a.id = m.user_id where m.user_id = u and m.project_id = p_project and a.active)
$$;
-- may u look at this person's hours and stand-ups
create function app.oversees(u int, p_user int) returns boolean language sql stable security definer set search_path = '' as $$
  select u = p_user or app.can(u, 'people.see') or exists (select 1 from app.admins where id = p_user and manager_id = u)
$$;
-- a role is within reach when it can do nothing the person cannot do
create function app.reaches(u int, p_role int) returns boolean language sql stable security definer set search_path = '' as $$
  select app.is_owner(u) or exists (select 1 from app.roles r, app.admins a join app.roles mine on mine.id = a.role_id where a.id = u and r.id = p_role and not r.locked and r.perms <@ mine.perms)
$$;
create function app.tell(u int, actor int, p_text text, p_task bigint default null) returns void language sql security definer set search_path = '' as $$
  insert into app.notes (user_id, by_id, text, task_id) select u, actor, left(p_text, 300), p_task where u is not null and u is distinct from actor and exists (select 1 from app.admins where id = u and active)
$$;
create function app.track(actor int, p_what text, p_project int default null, p_task bigint default null) returns void language sql security definer set search_path = '' as $$
  insert into app.log (user_id, what, project_id, task_id) values (actor, left(p_what, 300), p_project, p_task)
$$;
revoke execute on all functions in schema app from public, anon, authenticated;

-- DriesTech workspace, part 2: reading and changing. Errors with code DT001 are sentences the person may read.
/* ---- everything one person may see, in one call ---- */
create function public.team_data(p_secret text, p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u int; mine int[]; boss boolean; staff boolean; me app.admins;
begin
  perform app.guard(p_secret);
  u := app.admin_of(p_token);
  if u is null then return null; end if;
  update app.admins set seen_at = now() where id = u and (seen_at is null or seen_at < now() - interval '1 minute');
  select * into me from app.admins where id = u;
  mine := array(select p.id from app.projects p where app.can(u, 'projects.all') or exists (select 1 from app.project_members m where m.project_id = p.id and m.user_id = u));
  boss := app.can(u, 'people.see'); staff := app.can(u, 'team.manage');
  return jsonb_build_object(
    'me', jsonb_build_object('id', u, 'username', me.username, 'email', me.email, 'owner', app.is_owner(u), 'perms', (select case when locked then app.perms() else perms end from app.roles where id = me.role_id)),
    'people', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name, 'title', a.title, 'role_id', a.role_id, 'team_id', a.team_id, 'manager_id', a.manager_id, 'timezone', a.timezone,
        'active', a.active, 'joined', a.joined, 'seen_at', a.seen_at, 'email', a.email, 'username', case when staff or a.id = u then a.username end, 'reach', staff and a.id <> u and app.reaches(u, a.role_id)) order by a.name) from app.admins a), '[]'),
    'roles', (select jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'locked', r.locked, 'perms', case when r.locked then app.perms() else r.perms end, 'reach', app.reaches(u, r.id)) order by r.id) from app.roles r),
    'teams', coalesce((select jsonb_agg(to_jsonb(t) order by t.name) from app.teams t), '[]'),
    'projects', coalesce((select jsonb_agg(to_jsonb(p) - 'next_no' || jsonb_build_object('members', array(select user_id from app.project_members m where m.project_id = p.id)) order by p.status, p.name) from app.projects p where p.id = any (mine)), '[]'),
    'sprints', coalesce((select jsonb_agg(to_jsonb(s) order by s.starts) from app.sprints s where s.project_id = any (mine)), '[]'),
    'tasks', coalesce((select jsonb_agg(x.j) from (
      select to_jsonb(t) - 'about' || jsonb_build_object('comments', (select count(*) from app.comments c where c.task_id = t.id), 'minutes', (select coalesce(sum(minutes), 0) from app.time_logs l where l.task_id = t.id)) j
      from app.tasks t where t.project_id = any (mine) and (t.status <> 'done' or t.done_at > now() - interval '60 days' or t.sprint_id in (select id from app.sprints where status = 'active'))
      order by t.pos, t.id limit 4000) x), '[]'),
    'time', coalesce((select jsonb_agg(to_jsonb(l) || jsonb_build_object('project_id', t.project_id, 'task', p.key || '-' || t.no || ' ' || t.title) order by l.day desc, l.id desc)
      from app.time_logs l join app.tasks t on t.id = l.task_id join app.projects p on p.id = t.project_id where l.day > current_date - 60 and (l.user_id = u or boss or exists (select 1 from app.admins a where a.id = l.user_id and a.manager_id = u))), '[]'),
    'standups', coalesce((select jsonb_agg(to_jsonb(s) order by s.day desc, s.at desc) from app.standups s join app.admins a on a.id = s.user_id
      where s.day > current_date - 14 and (s.user_id = u or boss or a.manager_id = u or a.team_id = me.team_id)), '[]'),
    -- who is away is for everyone; the reason only for the person and whoever decides
    'leave', coalesce((select jsonb_agg(case when l.user_id = u or app.can(u, 'leave.approve') or a.manager_id = u then to_jsonb(l) || jsonb_build_object('mine_to_decide', l.user_id <> u or app.is_owner(u)) else jsonb_build_object('id', l.id, 'user_id', l.user_id, 'starts', l.starts, 'ends', l.ends, 'status', l.status) end order by l.starts desc)
      from app.leave l join app.admins a on a.id = l.user_id where l.ends > current_date - 180 and (l.user_id = u or app.can(u, 'leave.approve') or a.manager_id = u or (l.status = 'approved' and l.ends >= current_date - 1))), '[]'),
    'notices', coalesce((select jsonb_agg(to_jsonb(n) order by n.at desc) from (select * from app.notices order by at desc limit 20) n), '[]'),
    'docs', coalesce((select jsonb_agg(to_jsonb(d) - 'body' order by d.title) from app.docs d where d.project_id is null or d.project_id = any (mine)), '[]'),
    'notes', coalesce((select jsonb_agg(to_jsonb(n) order by n.at desc) from (select * from app.notes where user_id = u order by at desc limit 40) n), '[]'));
end $$;

create function public.team_get(p_secret text, p_token text, p_kind text, p_id bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u int;
begin
  perform app.guard(p_secret);
  u := app.admin_of(p_token);
  if u is null then return null; end if;
  if p_kind = 'task' then
    return coalesce((select jsonb_build_object('id', t.id, 'about', t.about,
      'comments', coalesce((select jsonb_agg(to_jsonb(c) order by c.at) from app.comments c where c.task_id = t.id), '[]'),
      'time', coalesce((select jsonb_agg(to_jsonb(l) order by l.day desc, l.id desc) from app.time_logs l where l.task_id = t.id and app.oversees(u, l.user_id)), '[]'),
      'log', coalesce((select jsonb_agg(to_jsonb(g) order by g.at desc) from (select * from app.log where task_id = t.id order by at desc limit 30) g), '[]'))
      from app.tasks t where t.id = p_id and app.sees(u, t.project_id)), jsonb_build_object('error', 'This task does not exist, or you are not in its project.'));
  elsif p_kind = 'doc' then
    return coalesce((select to_jsonb(d) from app.docs d where d.id = p_id and (d.project_id is null or app.sees(u, d.project_id))), jsonb_build_object('error', 'This page does not exist, or you are not in its project.'));
  elsif p_kind = 'log' then
    if not app.can(u, 'activity') then return jsonb_build_object('error', 'Your role does not allow that.'); end if;
    return jsonb_build_object('log', coalesce((select jsonb_agg(to_jsonb(g) order by g.id desc) from (select * from app.log where p_id = 0 or id < p_id order by id desc limit 100) g), '[]'));
  end if;
  return jsonb_build_object('error', 'Unknown request.');
end $$;

/* ---- projects, sprints, tasks ---- */
create function app.do_work(u int, k text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v bigint := (p->>'id')::bigint; t app.tasks; s app.sprints; pr app.projects; who int; n int; m int; label text;
begin
  case k
  when 'project-save' then
    perform app.need(u, 'projects.manage');
    if v is null then
      insert into app.projects (key, name, client, about, color, lead_id, due) values (upper(trim(p->>'key')), trim(p->>'name'), nullif(trim(p->>'client'), ''), nullif(left(p->>'about', 4000), ''), coalesce((p->>'color')::int, 0), (p->>'lead_id')::int, (p->>'due')::date) returning * into pr;
      insert into app.project_members values (pr.id, u) on conflict do nothing;
      perform app.track(u, 'created the project ' || pr.name, pr.id);
    else
      if not app.sees(u, v::int) then raise exception 'You are not in this project.' using errcode = 'DT001'; end if;
      update app.projects set name = trim(p->>'name'), client = nullif(trim(p->>'client'), ''), about = nullif(left(p->>'about', 4000), ''), color = coalesce((p->>'color')::int, color), lead_id = (p->>'lead_id')::int, due = (p->>'due')::date, status = coalesce(p->>'status', status) where id = v returning * into pr;
      perform app.track(u, 'changed the project ' || pr.name, pr.id);
    end if;
    if p ? 'members' then
      delete from app.project_members where project_id = pr.id and not (user_id = any (array(select jsonb_array_elements_text(p->'members')::int)));
      for who in select a.id from app.admins a where a.id = any (array(select jsonb_array_elements_text(p->'members')::int)) and a.active loop
        insert into app.project_members values (pr.id, who) on conflict do nothing;
        if found then perform app.tell(who, u, 'added you to ' || pr.name); end if;
      end loop;
    end if;
    if pr.lead_id is not null then insert into app.project_members values (pr.id, pr.lead_id) on conflict do nothing; end if;
    update app.tasks set assignee_id = null where project_id = pr.id and status <> 'done' and assignee_id is not null and not app.sees(assignee_id, pr.id);
    return jsonb_build_object('ok', true, 'id', pr.id);

  when 'sprint-save' then
    perform app.need(u, 'sprints.manage');
    if v is null then
      if not app.sees(u, (p->>'project_id')::int) then raise exception 'You are not in this project.' using errcode = 'DT001'; end if;
      insert into app.sprints (project_id, name, goal, starts, ends) values ((p->>'project_id')::int, trim(p->>'name'), nullif(left(p->>'goal', 500), ''), (p->>'starts')::date, (p->>'ends')::date) returning * into s;
      perform app.track(u, 'planned ' || s.name, s.project_id);
    else
      update app.sprints set name = trim(p->>'name'), goal = nullif(left(p->>'goal', 500), ''), starts = (p->>'starts')::date, ends = (p->>'ends')::date where id = v and status <> 'done' and app.sees(u, project_id) returning * into s;
    end if;
    return jsonb_build_object('ok', true, 'id', s.id);
  when 'sprint-start', 'sprint-close', 'sprint-delete' then
    perform app.need(u, 'sprints.manage');
    select * into s from app.sprints where id = v for update;
    if s.id is null or not app.sees(u, s.project_id) then raise exception 'This sprint does not exist.' using errcode = 'DT001'; end if;
    if k = 'sprint-start' then
      if s.status <> 'planned' then raise exception 'This sprint has already started.' using errcode = 'DT001'; end if;
      if exists (select 1 from app.sprints where project_id = s.project_id and status = 'active') then raise exception 'Finish the running sprint first.' using errcode = 'DT001'; end if;
      update app.sprints set status = 'active', points_planned = (select coalesce(sum(coalesce(points, 1)), 0) from app.tasks where sprint_id = v) where id = v;
      perform app.track(u, 'started ' || s.name, s.project_id);
      for who in select user_id from app.project_members where project_id = s.project_id loop perform app.tell(who, u, 'started ' || s.name); end loop;
    elsif k = 'sprint-close' then
      if s.status <> 'active' then raise exception 'This sprint is not running.' using errcode = 'DT001'; end if;
      if (p->>'to') is not null and not exists (select 1 from app.sprints where id = (p->>'to')::int and project_id = s.project_id and status = 'planned') then raise exception 'Choose a planned sprint for the open tasks.' using errcode = 'DT001'; end if;
      update app.sprints set status = 'done', closed_at = now(), points_planned = coalesce(points_planned, 0), points_done = (select coalesce(sum(coalesce(points, 1)), 0) from app.tasks where sprint_id = v and status = 'done') where id = v;
      update app.tasks set sprint_id = (p->>'to')::int where sprint_id = v and status <> 'done';
      perform app.track(u, 'finished ' || s.name, s.project_id);
    else
      if s.status <> 'planned' then raise exception 'Only a planned sprint can be deleted.' using errcode = 'DT001'; end if;
      delete from app.sprints where id = v;
      perform app.track(u, 'deleted ' || s.name, s.project_id);
    end if;
    return jsonb_build_object('ok', true);

  when 'task-save' then
    if v is null then
      perform app.need(u, 'tasks.create');
      if not app.sees(u, (p->>'project_id')::int) then raise exception 'You are not in this project.' using errcode = 'DT001'; end if;
      update app.projects set next_no = next_no + 1 where id = (p->>'project_id')::int returning * into pr;
      insert into app.tasks (project_id, no, title, creator_id, pos) values (pr.id, pr.next_no - 1, trim(p->>'title'), u, extract(epoch from now())) returning * into t;
      label := pr.key || '-' || t.no;
      perform app.track(u, 'added ' || label || ' ' || t.title, pr.id, t.id);
    else
      select * into t from app.tasks where id = v for update;
      if t.id is null or not app.sees(u, t.project_id) then raise exception 'This task does not exist, or you are not in its project.' using errcode = 'DT001'; end if;
      if not (app.can(u, 'tasks.edit') or u = t.assignee_id or u = t.creator_id or (p - 'id' - 'assignee_id' = '{}' and app.can(u, 'tasks.create'))) then raise exception 'You can only change tasks that are yours.' using errcode = 'DT001'; end if;
      select * into pr from app.projects where id = t.project_id;
      label := pr.key || '-' || t.no;
    end if;
    if p ? 'assignee_id' and (p->>'assignee_id')::int is distinct from t.assignee_id then
      who := (p->>'assignee_id')::int;
      if not app.can(u, 'tasks.assign') and (who is distinct from u or t.assignee_id is not null) and not (who is null and t.assignee_id = u) then raise exception 'You can only take open tasks yourself. Ask your lead to assign it.' using errcode = 'DT001'; end if;
      if who is not null and not exists (select 1 from app.admins where id = who and active) then raise exception 'This person is no longer active.' using errcode = 'DT001'; end if;
      if who is not null and not app.sees(who, t.project_id) then raise exception 'This person is not in the project yet.' using errcode = 'DT001'; end if;
      update app.tasks set assignee_id = who where id = t.id;
      perform app.tell(who, u, 'gave you ' || label || ' ' || coalesce(p->>'title', t.title), t.id);
      perform app.track(u, case when who is null then 'unassigned ' || label else 'gave ' || label || ' to ' || (select name from app.admins where id = who) end, t.project_id, t.id);
    end if;
    if p ? 'sprint_id' and (p->>'sprint_id')::int is distinct from t.sprint_id then
      if v is not null then perform app.need(u, 'sprints.manage'); end if;
      if (p->>'sprint_id') is not null and not exists (select 1 from app.sprints where id = (p->>'sprint_id')::int and project_id = t.project_id and status <> 'done') then raise exception 'This sprint is already finished.' using errcode = 'DT001'; end if;
      update app.tasks set sprint_id = (p->>'sprint_id')::int where id = t.id;
    end if;
    if p ? 'status' and p->>'status' <> t.status then
      perform app.track(u, 'moved ' || label || ' to ' || case p->>'status' when 'todo' then 'To do' when 'doing' then 'In progress' when 'review' then 'Review' else 'Done' end, t.project_id, t.id);
      if p->>'status' = 'review' and pr.lead_id is not null then perform app.tell(pr.lead_id, u, 'needs a review on ' || label || ' ' || t.title, t.id); end if;
      if p->>'status' = 'done' then perform app.tell(t.creator_id, u, 'finished ' || label || ' ' || t.title, t.id); end if;
    end if;
    update app.tasks set
      title = case when p ? 'title' then trim(p->>'title') else title end, about = case when p ? 'about' then nullif(left(p->>'about', 20000), '') else about end,
      kind = coalesce(p->>'kind', kind), priority = coalesce((p->>'priority')::int, priority), points = case when p ? 'points' then (p->>'points')::int else points end,
      due = case when p ? 'due' then (p->>'due')::date else due end, pos = coalesce((p->>'pos')::float8, pos),
      checklist = case when p ? 'checklist' and jsonb_typeof(p->'checklist') = 'array' and length((p->'checklist')::text) < 12000 then p->'checklist' else checklist end,
      done_at = case when p->>'status' = 'done' and status <> 'done' then now() when p ? 'status' and p->>'status' <> 'done' then null else done_at end,
      status = coalesce(p->>'status', status), updated_at = now()
    where id = t.id;
    return jsonb_build_object('ok', true, 'id', t.id);

  when 'task-delete' then
    select * into t from app.tasks where id = v;
    if t.id is null or not app.sees(u, t.project_id) then raise exception 'This task does not exist.' using errcode = 'DT001'; end if;
    if t.creator_id is distinct from u then perform app.need(u, 'tasks.delete'); end if;
    perform app.track(u, 'deleted ' || (select key from app.projects where id = t.project_id) || '-' || t.no || ' ' || t.title, t.project_id);
    delete from app.tasks where id = v;
    return jsonb_build_object('ok', true);
  when 'comment-add', 'time-add' then
    select * into t from app.tasks where id = (p->>'task_id')::bigint;
    if t.id is null or not app.sees(u, t.project_id) then raise exception 'This task does not exist.' using errcode = 'DT001'; end if;
    label := (select key from app.projects where id = t.project_id) || '-' || t.no;
    if k = 'comment-add' then
      insert into app.comments (task_id, user_id, body) values (t.id, u, trim(p->>'body'));
      for who in select distinct x from (select t.assignee_id x union select t.creator_id union select user_id from app.comments where task_id = t.id) q where app.sees(x, t.project_id) loop perform app.tell(who, u, 'commented on ' || label || ' ' || t.title, t.id); end loop;
    else
      if (p->>'day')::date > current_date + 1 or (p->>'day')::date < current_date - 60 then raise exception 'Choose a day in the last 60 days.' using errcode = 'DT001'; end if;
      insert into app.time_logs (task_id, user_id, day, minutes, note) values (t.id, u, (p->>'day')::date, (p->>'minutes')::int, nullif(left(p->>'note', 300), ''));
    end if;
    return jsonb_build_object('ok', true);
  when 'comment-delete' then
    delete from app.comments c using app.tasks x where c.id = v and x.id = c.task_id and (c.user_id = u or (app.can(u, 'tasks.delete') and app.sees(u, x.project_id)));
    return jsonb_build_object('ok', true);
  when 'time-delete' then
    delete from app.time_logs where id = v and user_id = u;
    return jsonb_build_object('ok', true);
  else return null;
  end case;
end $$;

/* ---- people, roles, teams ---- */
create function app.invite(p_user int) returns text language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  delete from app.invites where user_id = p_user or expires_at < now();
  insert into app.invites values (encode(extensions.digest(t, 'sha256'), 'hex'), p_user, now() + interval '7 days');
  return t;
end $$;

create function app.do_people(u int, k text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v int := (p->>'id')::int; a app.admins; r app.roles; mine text[]; want text[]; boss int; hops int := 0;
begin
  case k
  when 'person-add' then
    perform app.need(u, 'team.manage');
    if not app.reaches(u, (p->>'role_id')::int) then raise exception 'You cannot give a role that can do more than yours.' using errcode = 'DT001'; end if;
    if lower(trim(p->>'username')) !~ '^[a-z0-9][a-z0-9._-]{2,39}$' then raise exception 'Username: 3 to 40 letters, numbers, dots or dashes.' using errcode = 'DT001'; end if;
    if length(trim(p->>'name')) < 2 then raise exception 'Enter the person’s name.' using errcode = 'DT001'; end if;
    if exists (select 1 from app.admins where username = lower(trim(p->>'username'))) then raise exception 'That username is already used.' using errcode = 'DT001'; end if;
    insert into app.admins (username, pass_hash, name, email, title, role_id, team_id, manager_id, joined)
    values (lower(trim(p->>'username')), extensions.crypt(encode(extensions.gen_random_bytes(24), 'hex'), extensions.gen_salt('bf', 10)), left(trim(p->>'name'), 80), nullif(left(trim(p->>'email'), 160), ''), nullif(left(trim(p->>'title'), 80), ''), (p->>'role_id')::int, (p->>'team_id')::int, (p->>'manager_id')::int, false) returning * into a;
    perform app.track(u, 'invited ' || a.name || ' as ' || (select name from app.roles where id = a.role_id));
    return jsonb_build_object('ok', true, 'id', a.id, 'invite', app.invite(a.id));
  when 'person-save', 'person-link', 'person-off', 'person-on' then
    perform app.need(u, 'team.manage');
    select * into a from app.admins where id = v;
    if a.id is null then raise exception 'This person does not exist.' using errcode = 'DT001'; end if;
    if v = u and k <> 'person-save' then raise exception 'Someone else has to do that for you.' using errcode = 'DT001'; end if;
    if v <> u and not app.reaches(u, a.role_id) then raise exception 'This person’s role is above yours.' using errcode = 'DT001'; end if;
    if k = 'person-link' then
      if not a.active then raise exception 'Switch the person on first.' using errcode = 'DT001'; end if;
      perform app.track(u, 'made a new sign-in link for ' || a.name);
      return jsonb_build_object('ok', true, 'invite', app.invite(v));
    elsif k = 'person-off' then
      update app.admins set active = false where id = v;
      delete from app.sessions where admin_id = v; delete from app.invites where user_id = v;
      update app.tasks set assignee_id = null where assignee_id = v and status <> 'done';
      perform app.track(u, 'switched off ' || a.name);
    elsif k = 'person-on' then
      update app.admins set active = true where id = v;
      perform app.track(u, 'switched on ' || a.name);
    else
      if (p->>'role_id')::int <> a.role_id then
        if v = u then raise exception 'You cannot change your own role.' using errcode = 'DT001'; end if;
        if not app.reaches(u, (p->>'role_id')::int) then raise exception 'You cannot give a role that can do more than yours.' using errcode = 'DT001'; end if;
        perform app.track(u, 'made ' || a.name || ' ' || (select name from app.roles where id = (p->>'role_id')::int));
      end if;
      boss := (p->>'manager_id')::int;
      while boss is not null and hops < 50 loop
        if boss = v then raise exception 'That would make two people each other’s manager.' using errcode = 'DT001'; end if;
        select manager_id into boss from app.admins where id = boss; hops := hops + 1;
      end loop;
      if length(trim(p->>'name')) < 2 then raise exception 'Enter the person’s name.' using errcode = 'DT001'; end if;
      update app.admins set name = left(trim(p->>'name'), 80), title = nullif(left(trim(p->>'title'), 80), ''), email = nullif(left(trim(p->>'email'), 160), ''), role_id = (p->>'role_id')::int, team_id = (p->>'team_id')::int, manager_id = (p->>'manager_id')::int where id = v;
    end if;
    return jsonb_build_object('ok', true);
  when 'profile' then
    if length(trim(p->>'name')) < 2 then raise exception 'Enter your name.' using errcode = 'DT001'; end if;
    if not exists (select 1 from pg_catalog.pg_timezone_names where name = p->>'timezone') then raise exception 'Choose a time zone from the list.' using errcode = 'DT001'; end if;
    update app.admins set name = left(trim(p->>'name'), 80), title = nullif(left(trim(p->>'title'), 80), ''), email = nullif(left(trim(p->>'email'), 160), ''), timezone = p->>'timezone' where id = u;
    return jsonb_build_object('ok', true);
  when 'role-save', 'role-delete' then
    perform app.need(u, 'roles.manage');
    if v is not null then
      select * into r from app.roles where id = v;
      if r.id is null or r.locked then raise exception 'This role cannot be changed.' using errcode = 'DT001'; end if;
      if not app.reaches(u, v) then raise exception 'This role can do more than yours.' using errcode = 'DT001'; end if;
      if v = (select role_id from app.admins where id = u) then raise exception 'You cannot change your own role.' using errcode = 'DT001'; end if;
    end if;
    if k = 'role-delete' then
      if exists (select 1 from app.admins where role_id = v) then raise exception 'Give the people in this role another one first.' using errcode = 'DT001'; end if;
      delete from app.roles where id = v;
      perform app.track(u, 'deleted the role ' || r.name);
      return jsonb_build_object('ok', true);
    end if;
    want := array(select distinct x from jsonb_array_elements_text(p->'perms') x where x = any (app.perms()));
    select case when x.locked then app.perms() else x.perms end into mine from app.admins y join app.roles x on x.id = y.role_id where y.id = u;
    if not want <@ mine then raise exception 'You cannot give a permission you do not have.' using errcode = 'DT001'; end if;
    if v is null then insert into app.roles (name, perms) values (trim(p->>'name'), want) returning id into v; else update app.roles set name = trim(p->>'name'), perms = want where id = v; end if;
    perform app.track(u, 'saved the role ' || trim(p->>'name'));
    return jsonb_build_object('ok', true, 'id', v);
  when 'team-save' then
    perform app.need(u, 'team.manage');
    if v is null then insert into app.teams (name, lead_id) values (trim(p->>'name'), (p->>'lead_id')::int) returning id into v; else update app.teams set name = trim(p->>'name'), lead_id = (p->>'lead_id')::int where id = v; end if;
    return jsonb_build_object('ok', true, 'id', v);
  when 'team-delete' then
    perform app.need(u, 'team.manage');
    delete from app.teams where id = v;
    return jsonb_build_object('ok', true);
  else return null;
  end case;
end $$;

/* ---- stand-ups, time off, news, docs ---- */
create function app.do_daily(u int, k text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v bigint := (p->>'id')::bigint; l app.leave; who int; me app.admins; d app.docs;
begin
  select * into me from app.admins where id = u;
  case k
  when 'standup' then
    if coalesce(trim(p->>'did'), '') || coalesce(trim(p->>'plan'), '') = '' then raise exception 'Write what you did or what is next.' using errcode = 'DT001'; end if;
    insert into app.standups (user_id, day, did, plan, blocked) values (u, (now() at time zone me.timezone)::date, nullif(left(trim(p->>'did'), 1500), ''), nullif(left(trim(p->>'plan'), 1500), ''), nullif(left(trim(p->>'blocked'), 1500), ''))
    on conflict (user_id, day) do update set did = excluded.did, plan = excluded.plan, blocked = excluded.blocked, at = now();
    if coalesce(trim(p->>'blocked'), '') <> '' then perform app.tell(me.manager_id, u, 'is blocked: ' || left(trim(p->>'blocked'), 200)); end if;
  when 'leave-ask' then
    if (p->>'starts')::date < current_date - 30 then raise exception 'That is too far in the past.' using errcode = 'DT001'; end if;
    insert into app.leave (user_id, starts, ends, kind, note) values (u, (p->>'starts')::date, (p->>'ends')::date, coalesce(p->>'kind', 'holiday'), nullif(left(trim(p->>'note'), 500), ''));
    if me.manager_id is not null then perform app.tell(me.manager_id, u, 'asked for time off');
    else for who in select id from app.admins where active and app.can(id, 'leave.approve') loop perform app.tell(who, u, 'asked for time off'); end loop; end if;
  when 'leave-decide' then
    select * into l from app.leave where id = v;
    if l.id is null or not (app.can(u, 'leave.approve') or exists (select 1 from app.admins where id = l.user_id and manager_id = u)) then raise exception 'Your role does not allow that.' using errcode = 'DT001'; end if;
    if l.user_id = u and not app.is_owner(u) then raise exception 'Someone else has to answer your own request.' using errcode = 'DT001'; end if;
    if p->>'status' not in ('approved', 'refused') then raise exception 'Choose approve or refuse.' using errcode = 'DT001'; end if;
    update app.leave set status = p->>'status', decided_by = u where id = v;
    perform app.tell(l.user_id, u, p->>'status' || ' your time off');
    perform app.track(u, p->>'status' || ' time off for ' || (select name from app.admins where id = l.user_id));
  when 'leave-delete' then
    delete from app.leave where id = v and user_id = u and (status <> 'approved' or starts > current_date);
    if not found then raise exception 'Time off that has started stays in the record.' using errcode = 'DT001'; end if;
  when 'notice-add' then
    perform app.need(u, 'notices.post');
    insert into app.notices (user_id, title, body) values (u, trim(p->>'title'), nullif(left(trim(p->>'body'), 3000), ''));
    for who in select id from app.admins where active and joined loop perform app.tell(who, u, 'posted: ' || trim(p->>'title')); end loop;
  when 'notice-delete' then
    perform app.need(u, 'notices.post');
    delete from app.notices where id = v;
  when 'doc-save' then
    perform app.need(u, 'docs.edit');
    if (p->>'project_id') is not null and not app.sees(u, (p->>'project_id')::int) then raise exception 'You are not in this project.' using errcode = 'DT001'; end if;
    if v is null then
      insert into app.docs (title, body, project_id, updated_by) values (trim(p->>'title'), left(coalesce(p->>'body', ''), 30000), (p->>'project_id')::int, u) returning id into v;
    else
      select * into d from app.docs where id = v;
      if d.id is null or (d.project_id is not null and not app.sees(u, d.project_id)) then raise exception 'This page does not exist.' using errcode = 'DT001'; end if;
      if (p->>'was') is not null and (p->>'was')::timestamptz <> d.updated_at then raise exception 'Someone else changed this page while you were writing. Copy your text, then open it again.' using errcode = 'DT001'; end if;
      update app.docs set title = trim(p->>'title'), body = left(coalesce(p->>'body', ''), 30000), project_id = (p->>'project_id')::int, updated_by = u, updated_at = now() where id = v;
    end if;
    return jsonb_build_object('ok', true, 'id', v);
  when 'doc-delete' then
    perform app.need(u, 'docs.edit');
    select * into d from app.docs where id = v;
    if d.id is null or (d.project_id is not null and not app.sees(u, d.project_id)) then raise exception 'This page does not exist.' using errcode = 'DT001'; end if;
    delete from app.docs where id = v;
    perform app.track(u, 'deleted the page ' || d.title);
  when 'notes-read' then update app.notes set read = true where user_id = u and not read;
  else return null;
  end case;
  return jsonb_build_object('ok', true);
end $$;

create function public.team_do(p_secret text, p_token text, p_kind text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u int;
begin
  perform app.guard(p_secret);
  u := app.admin_of(p_token);
  if u is null then return null; end if;
  return coalesce(app.do_work(u, p_kind, p), app.do_people(u, p_kind, p), app.do_daily(u, p_kind, p), jsonb_build_object('error', 'Unknown request.'));
exception
  when sqlstate 'DT001' then return jsonb_build_object('error', sqlerrm);
  when unique_violation then return jsonb_build_object('error', 'That name is already used.');
  when foreign_key_violation then return jsonb_build_object('error', 'Something you chose no longer exists. Refresh and try again.');
  when check_violation or not_null_violation or invalid_text_representation or datetime_field_overflow or invalid_datetime_format or numeric_value_out_of_range then return jsonb_build_object('error', 'Something is missing or not valid. Please check the form.');
end $$;

/* ---- joining: the link sets a password, once ---- */
create function public.web_join(p_secret text, p_invite text, p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a app.admins; h text := encode(extensions.digest(coalesce(p_invite, ''), 'sha256'), 'hex');
begin
  perform app.guard(p_secret);
  select x.* into a from app.invites i join app.admins x on x.id = i.user_id where i.token_hash = h and i.expires_at > now() and x.active for update of i;
  if a.id is null then return jsonb_build_object('error', 'link'); end if;
  if p_pass is null then return jsonb_build_object('name', a.name, 'username', a.username); end if;
  if length(p_pass) < 10 or length(p_pass) > 200 then return jsonb_build_object('error', 'short'); end if;
  if position(a.username in lower(p_pass)) > 0 then return jsonb_build_object('error', 'easy'); end if;
  update app.admins set pass_hash = extensions.crypt(p_pass, extensions.gen_salt('bf', 10)), joined = true where id = a.id;
  delete from app.invites where user_id = a.id; delete from app.sessions where admin_id = a.id;
  perform app.track(a.id, 'joined the workspace');
  return jsonb_build_object('ok', true, 'username', a.username);
end $$;

/* ---- the first functions, now with roles ---- */
create or replace function public.admin_login(p_secret text, p_user text, p_pass text, p_ip text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a app.admins; t text;
begin
  perform app.guard(p_secret);
  if (select count(*) from app.hits where bucket = 'login-fail' and who = p_ip and at > now() - interval '15 minutes') >= 5
     or (select count(*) from app.hits where bucket = 'login-fail' and at > now() - interval '1 hour') >= 40 then
    return jsonb_build_object('error', 'locked');
  end if;
  select * into a from app.admins where username = lower(trim(p_user)) and active;
  if a.id is null or a.pass_hash is distinct from extensions.crypt(p_pass, a.pass_hash) then
    insert into app.hits (bucket, who) values ('login-fail', p_ip);
    return jsonb_build_object('error', 'wrong');
  end if;
  delete from app.sessions where expires_at < now();
  t := encode(extensions.gen_random_bytes(32), 'hex');
  insert into app.sessions values (encode(extensions.digest(t, 'sha256'), 'hex'), a.id, now() + interval '7 days');
  return jsonb_build_object('token', t);
end $$;

create or replace function public.admin_data(p_secret text, p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_admin int; ok boolean;
begin
  perform app.guard(p_secret);
  v_admin := app.admin_of(p_token);
  if v_admin is null then return null; end if;
  ok := app.can(v_admin, 'website'); -- without it: the same shape, but empty
  return jsonb_build_object(
    'name', (select name from app.admins where id = v_admin),
    'leads', coalesce((select jsonb_agg(to_jsonb(l) order by l.created_at desc) from (select * from app.leads where ok order by created_at desc limit 300) l), '[]'),
    'meetings', coalesce((select jsonb_agg(to_jsonb(m) order by m.starts_at) from (select * from app.meetings where ok and starts_at > now() - interval '60 days' order by starts_at limit 400) m), '[]'),
    'chats', coalesce((select jsonb_agg(to_jsonb(c) order by c.updated_at desc) from (select * from app.chats where ok order by updated_at desc limit 100) c), '[]'),
    'chats_week', (select count(*) from app.chats where ok and created_at > now() - interval '7 days'),
    'settings', (select jsonb_build_object('days', days, 'start_min', start_min, 'end_min', end_min, 'slot_min', slot_min) from app.config));
end $$;

create or replace function public.admin_update(p_secret text, p_token text, p_kind text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_admin int; v_id text := p->>'id';
begin
  perform app.guard(p_secret);
  v_admin := app.admin_of(p_token);
  if v_admin is null then return null; end if;
  if p_kind in ('lead', 'meeting', 'delete-lead', 'delete-chat') then perform app.need(v_admin, 'website.edit'); end if;
  if p_kind = 'settings' then perform app.need(v_admin, 'settings'); end if;
  case p_kind
    when 'lead' then update app.leads set status = p->>'status' where id = v_id::bigint;
    when 'meeting' then update app.meetings set status = p->>'status' where id = v_id::bigint;
    when 'delete-lead' then delete from app.leads where id = v_id::bigint; perform app.track(v_admin, 'deleted a lead');
    when 'delete-chat' then delete from app.chats where id = v_id::uuid; perform app.track(v_admin, 'deleted a website chat');
    when 'settings' then
      update app.config set days = array(select jsonb_array_elements_text(p->'days')::int), start_min = (p->>'start_min')::int, end_min = (p->>'end_min')::int, slot_min = (p->>'slot_min')::int where id;
      perform app.track(v_admin, 'changed the meeting hours');
    when 'password' then
      if not exists (select 1 from app.admins where id = v_admin and pass_hash = extensions.crypt(p->>'old', pass_hash)) then return jsonb_build_object('error', 'wrong'); end if;
      if coalesce(length(p->>'new'), 0) < 10 then return jsonb_build_object('error', 'short'); end if;
      update app.admins set pass_hash = extensions.crypt(p->>'new', extensions.gen_salt('bf', 10)) where id = v_admin;
      delete from app.sessions where admin_id = v_admin and token_hash <> encode(extensions.digest(p_token, 'sha256'), 'hex');
    else return jsonb_build_object('error', 'unknown');
  end case;
  return jsonb_build_object('ok', true);
exception
  when unique_violation then return jsonb_build_object('error', 'taken');
  when sqlstate 'DT001' then return jsonb_build_object('error', 'role');
end $$;

revoke execute on all functions in schema app from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['team_data(text,text)', 'team_get(text,text,text,bigint)', 'team_do(text,text,text,jsonb)', 'web_join(text,text,text)'] loop
    execute format('revoke execute on function public.%s from public, authenticated', f);
    execute format('grant execute on function public.%s to anon', f);
  end loop;
end $$;
