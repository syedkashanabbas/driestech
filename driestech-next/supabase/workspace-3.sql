-- DriesTech workspace, part 3: epics, subtasks, labels, links, watchers, files, own columns, saved views. Run after workspace.sql.
alter table app.projects add column flow jsonb not null default '[{"id":"todo","name":"To do"},{"id":"doing","name":"In progress"},{"id":"review","name":"Review"},{"id":"done","name":"Done"}]';
alter table app.tasks drop constraint tasks_status_check, drop constraint tasks_kind_check,
  add column parent_id bigint references app.tasks on delete set null, add column labels text[] not null default '{}', add column starts date, add column estimate int check (estimate between 1 and 60000),
  add constraint tasks_kind_check check (kind in ('epic','story','task','bug','subtask')), add constraint tasks_status_check check (status ~ '^[a-z0-9]{2,12}$'), alter column priority set default 1;
create index on app.tasks (parent_id);
create table app.links (from_id bigint references app.tasks on delete cascade, to_id bigint references app.tasks on delete cascade, kind text not null check (kind in ('blocks','relates','duplicates')), primary key (from_id, to_id), check (from_id <> to_id));
create index on app.links (to_id);
create table app.watchers (task_id bigint references app.tasks on delete cascade, user_id int references app.admins on delete cascade, primary key (task_id, user_id));
create index on app.watchers (user_id);
create table app.files (id uuid primary key default gen_random_uuid(), task_id bigint not null references app.tasks on delete cascade, user_id int references app.admins on delete set null, name text not null check (length(name) between 1 and 160), mime text not null, size int not null, data bytea not null, at timestamptz not null default now());
create index on app.files (task_id); create index on app.files (user_id);
create table app.filters (id int generated always as identity primary key, user_id int not null references app.admins on delete cascade, project_id int not null references app.projects on delete cascade, name text not null check (length(name) between 1 and 60), q jsonb not null, shared boolean not null default false);
create index on app.filters (user_id); create index on app.filters (project_id);
alter table app.links enable row level security; alter table app.watchers enable row level security; alter table app.files enable row level security; alter table app.filters enable row level security;

create function app.flow_name(p_project int, p_status text) returns text language sql stable security definer set search_path = '' as $$
  select coalesce((select c->>'name' from app.projects, jsonb_array_elements(flow) c where id = p_project and c->>'id' = p_status), p_status) $$;

/* ---- what a valid issue looks like, whoever changes it ---- */
create function app.check_task() returns trigger language plpgsql security definer set search_path = '' as $$
declare up app.tasks;
begin
  if tg_op = 'UPDATE' and new.kind = 'subtask' and new.parent_id is null and old.parent_id is not null and old.kind = 'subtask' then new.kind := 'task'; end if; -- its parent is gone
  if not exists (select 1 from app.projects, jsonb_array_elements(flow) c where id = new.project_id and c->>'id' = new.status) then raise exception 'This column does not exist in the project any more.' using errcode = 'DT001'; end if;
  if new.kind in ('epic', 'subtask') then new.sprint_id := null; end if;
  if new.kind = 'epic' then new.parent_id := null; end if;
  if new.parent_id is not null then
    select * into up from app.tasks where id = new.parent_id;
    if up.id is null or up.project_id <> new.project_id or up.id = new.id then raise exception 'Choose a parent from the same project.' using errcode = 'DT001'; end if;
    if new.kind = 'subtask' and up.kind in ('epic', 'subtask') then raise exception 'A subtask belongs to a story, task or bug.' using errcode = 'DT001'; end if;
    if new.kind <> 'subtask' and up.kind <> 'epic' then raise exception 'Only an epic can be the parent here.' using errcode = 'DT001'; end if;
  elsif new.kind = 'subtask' then raise exception 'A subtask needs a parent.' using errcode = 'DT001'; end if;
  if tg_op = 'UPDATE' and new.kind <> old.kind and exists (select 1 from app.tasks where parent_id = new.id) and (old.kind = 'epic' or new.kind in ('epic', 'subtask')) then raise exception 'Move the issues inside it first, then change the type.' using errcode = 'DT001'; end if;
  if new.starts is not null and new.due is not null and new.starts > new.due then raise exception 'The start date is after the due date.' using errcode = 'DT001'; end if;
  new.labels := array(select distinct left(regexp_replace(lower(trim(l)), '\s+', '-', 'g'), 30) from unnest(new.labels) l where trim(l) <> '' limit 12);
  return new;
end $$;
create trigger check_task before insert or update on app.tasks for each row execute function app.check_task();

create function app.track_fields(u int, t app.tasks, p jsonb, label text) returns void language plpgsql security definer set search_path = '' as $$
declare names text[] := array['Low','Normal','High','Urgent'];
  procedure_dummy int;
begin
  if p ? 'title' and trim(p->>'title') <> t.title then perform app.track(u, 'renamed ' || label || ' from “' || t.title || '”', t.project_id, t.id); end if;
  if p ? 'about' and coalesce(p->>'about', '') <> coalesce(t.about, '') then perform app.track(u, 'changed the description of ' || label, t.project_id, t.id); end if;
  if p ? 'priority' and (p->>'priority')::int <> t.priority then perform app.track(u, 'changed the priority of ' || label || ' from ' || names[t.priority + 1] || ' to ' || names[(p->>'priority')::int + 1], t.project_id, t.id); end if;
  if p ? 'kind' and p->>'kind' <> t.kind then perform app.track(u, 'changed the type of ' || label || ' from ' || t.kind || ' to ' || (p->>'kind'), t.project_id, t.id); end if;
  if p ? 'points' and (p->>'points')::int is distinct from t.points then perform app.track(u, 'changed the points of ' || label || ' from ' || coalesce(t.points::text, 'none') || ' to ' || coalesce(p->>'points', 'none'), t.project_id, t.id); end if;
  if p ? 'due' and (p->>'due')::date is distinct from t.due then perform app.track(u, 'changed the due date of ' || label || ' from ' || coalesce(t.due::text, 'none') || ' to ' || coalesce(p->>'due', 'none'), t.project_id, t.id); end if;
  if p ? 'sprint_id' and (p->>'sprint_id')::int is distinct from t.sprint_id then perform app.track(u, 'moved ' || label || ' to ' || coalesce((select name from app.sprints where id = (p->>'sprint_id')::int), 'the backlog'), t.project_id, t.id); end if;
  if p ? 'parent_id' and (p->>'parent_id')::bigint is distinct from t.parent_id then perform app.track(u, 'changed the parent of ' || label || ' to ' || coalesce((select title from app.tasks where id = (p->>'parent_id')::bigint and project_id = t.project_id), 'none'), t.project_id, t.id); end if;
end $$;

/* ---- the new actions ---- */
create function app.do_more(u int, k text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v bigint; t app.tasks; o app.tasks; c jsonb; n int := 0; one jsonb; ids text[]; who int;
begin
  if k in ('link-add', 'link-delete', 'watch', 'comment-save') then
    select * into t from app.tasks where id = coalesce((p->>'task_id')::bigint, (select task_id from app.comments where id = (p->>'id')::bigint));
    if t.id is null or not app.sees(u, t.project_id) then raise exception 'This issue does not exist, or you are not in its project.' using errcode = 'DT001'; end if;
  end if;
  case k
  when 'link-add', 'link-delete' then
    select * into o from app.tasks where id = (p->>'to_id')::bigint;
    if o.id is null or not app.sees(u, o.project_id) then raise exception 'This issue does not exist, or you are not in its project.' using errcode = 'DT001'; end if;
    perform app.need(u, 'tasks.create');
    delete from app.links where (from_id, to_id) in ((t.id, o.id), (o.id, t.id));
    if k = 'link-add' then
      if p->>'kind' = 'blocked' then insert into app.links values (o.id, t.id, 'blocks'); else insert into app.links values (t.id, o.id, p->>'kind'); end if;
      perform app.track(u, 'linked it to ' || (select key from app.projects where id = o.project_id) || '-' || o.no, t.project_id, t.id);
    end if;
  when 'watch' then
    if (p->>'on')::boolean then insert into app.watchers values (t.id, u) on conflict do nothing; else delete from app.watchers where task_id = t.id and user_id = u; end if;
  when 'comment-save' then
    update app.comments set body = trim(p->>'body') where id = (p->>'id')::bigint and user_id = u;
    if not found then raise exception 'You can only edit your own comments.' using errcode = 'DT001'; end if;
  when 'flow-save' then
    perform app.need(u, 'projects.manage');
    if not app.sees(u, (p->>'project_id')::int) then raise exception 'You are not in this project.' using errcode = 'DT001'; end if;
    n := jsonb_array_length(p->'flow');
    if n < 2 or n > 8 or p->'flow'->0->>'id' <> 'todo' or p->'flow'->(n - 1)->>'id' <> 'done' then raise exception 'Keep 2 to 8 columns, with the first and last one in place.' using errcode = 'DT001'; end if;
    c := '[]';
    for one in select * from jsonb_array_elements(p->'flow') loop
      if coalesce(one->>'id', '') !~ '^[a-z0-9]{2,12}$' or length(trim(coalesce(one->>'name', ''))) not between 1 and 30 then raise exception 'Every column needs a name of up to 30 letters.' using errcode = 'DT001'; end if;
      c := c || jsonb_build_object('id', one->>'id', 'name', trim(one->>'name'), 'max', case when (one->>'max')::int between 1 and 99 then (one->>'max')::int end);
    end loop;
    ids := array(select x->>'id' from jsonb_array_elements(c) x);
    if (select count(distinct x) from unnest(ids) x) <> n then raise exception 'Two columns are the same.' using errcode = 'DT001'; end if;
    if exists (select 1 from app.tasks where project_id = (p->>'project_id')::int and not (status = any (ids))) then raise exception 'Move the issues out of that column first.' using errcode = 'DT001'; end if;
    update app.projects set flow = c where id = (p->>'project_id')::int;
    perform app.track(u, 'changed the board columns', (p->>'project_id')::int);
  when 'task-bulk' then
    if jsonb_array_length(p->'ids') > 100 then raise exception 'Choose up to 100 issues at once.' using errcode = 'DT001'; end if;
    for v in select x::bigint from jsonb_array_elements_text(p->'ids') x loop
      if (p->>'delete')::boolean then perform app.do_work(u, 'task-delete', jsonb_build_object('id', v)); else perform app.do_work(u, 'task-save', (p->'set') || jsonb_build_object('id', v)); end if;
    end loop;
  when 'filter-save' then
    if not app.sees(u, (p->>'project_id')::int) then raise exception 'You are not in this project.' using errcode = 'DT001'; end if;
    if length((p->'q')::text) > 4000 or (select count(*) from app.filters where user_id = u) >= 60 then raise exception 'You have too many saved views. Delete one first.' using errcode = 'DT001'; end if;
    insert into app.filters (user_id, project_id, name, q, shared) values (u, (p->>'project_id')::int, trim(p->>'name'), p->'q', coalesce((p->>'shared')::boolean, false)) returning id into n;
    return jsonb_build_object('ok', true, 'id', n);
  when 'filter-delete' then
    delete from app.filters where id = (p->>'id')::int and user_id = u;
  when 'file-delete' then
    delete from app.files f using app.tasks x where f.id = (p->>'id')::uuid and x.id = f.task_id and app.sees(u, x.project_id) and (f.user_id = u or app.can(u, 'tasks.delete'));
    if not found then raise exception 'Only the person who added it or a lead can delete this file.' using errcode = 'DT001'; end if;
  else return null;
  end case;
  return jsonb_build_object('ok', true);
end $$;

/* ---- files live in the database: small, private, and only for people in the project ---- */
create function public.file_put(p_secret text, p_token text, p_task bigint, p_name text, p_mime text, p_data text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u int; t app.tasks; b bytea; v uuid;
begin
  perform app.guard(p_secret);
  u := app.admin_of(p_token);
  if u is null then return null; end if;
  select * into t from app.tasks where id = p_task;
  if t.id is null or not app.sees(u, t.project_id) or not app.can(u, 'tasks.create') then return jsonb_build_object('error', 'You cannot add files here.'); end if;
  b := decode(p_data, 'base64');
  if length(b) > 3200000 then return jsonb_build_object('error', 'Files can be up to 3 MB.'); end if;
  if (select count(*) from app.files where task_id = p_task) >= 30 then return jsonb_build_object('error', 'An issue can have up to 30 files.'); end if;
  if (select coalesce(sum(size), 0) from app.files) + length(b) > 250000000 then return jsonb_build_object('error', 'The file storage is full. Delete old files first.'); end if;
  insert into app.files (task_id, user_id, name, mime, size, data) values (p_task, u, left(p_name, 160), left(p_mime, 80), length(b), b) returning id into v;
  perform app.track(u, 'attached ' || left(p_name, 160), t.project_id, t.id);
  return jsonb_build_object('ok', true, 'id', v);
end $$;
create function public.file_get(p_secret text, p_token text, p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u int;
begin
  perform app.guard(p_secret);
  u := app.admin_of(p_token);
  if u is null then return null; end if;
  return coalesce((select jsonb_build_object('name', f.name, 'mime', f.mime, 'data', encode(f.data, 'base64')) from app.files f join app.tasks t on t.id = f.task_id where f.id = p_id and app.sees(u, t.project_id)), jsonb_build_object('error', 'none'));
end $$;

/* ---- teach the earlier functions the new fields; each text must be found exactly once ---- */
create or replace function pg_temp.patch(f text, a text, b text) returns void language plpgsql as $$
declare d text := pg_get_functiondef(f::regprocedure);
begin
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'patch: % in %', left(a, 60), f; end if;
  execute replace(d, a, b);
end $$;
select pg_temp.patch('app.do_work(int,text,jsonb)', $a$case p->>'status' when 'todo' then 'To do' when 'doing' then 'In progress' when 'review' then 'Review' else 'Done' end$a$, $b$app.flow_name(t.project_id, p->>'status')$b$);
select pg_temp.patch('app.do_work(int,text,jsonb)', $a$if p->>'status' = 'done' then perform app.tell(t.creator_id, u, 'finished ' || label || ' ' || t.title, t.id); end if;$a$,
 $b$for who in select t.creator_id where p->>'status' = 'done' union select user_id from app.watchers where task_id = t.id loop perform app.tell(who, u, case when p->>'status' = 'done' then 'finished ' || label else 'moved ' || label || ' to ' || app.flow_name(t.project_id, p->>'status') end || ' ' || t.title, t.id); end loop;$b$);
select pg_temp.patch('app.do_work(int,text,jsonb)', $a$    update app.tasks set
      title = case$a$, $b$    if v is not null then perform app.track_fields(u, t, p, label); end if;
    update app.tasks set
      parent_id = case when p ? 'parent_id' then (p->>'parent_id')::bigint else parent_id end, starts = case when p ? 'starts' then (p->>'starts')::date else starts end,
      estimate = case when p ? 'estimate' then (p->>'estimate')::int else estimate end, labels = case when jsonb_typeof(p->'labels') = 'array' then array(select jsonb_array_elements_text(p->'labels')) else labels end,
      title = case$b$);
select pg_temp.patch('app.do_work(int,text,jsonb)', $a$delete from app.tasks where id = v;$a$, $b$delete from app.tasks where parent_id = v and kind = 'subtask'; delete from app.tasks where id = v;$b$);
select pg_temp.patch('app.do_work(int,text,jsonb)', $a$union select user_id from app.comments where task_id = t.id)$a$, $b$union select user_id from app.comments where task_id = t.id union select user_id from app.watchers where task_id = t.id union select id from app.admins where active and p->'mentions' @> to_jsonb(id))$b$);
select pg_temp.patch('app.do_work(int,text,jsonb)', $a$'commented on ' || label$a$, $b$case when p->'mentions' @> to_jsonb(who) then 'mentioned you on ' else 'commented on ' end || label$b$);
select pg_temp.patch('public.team_do(text,text,text,jsonb)', $a$app.do_daily(u, p_kind, p),$a$, $b$app.do_daily(u, p_kind, p), app.do_more(u, p_kind, p),$b$);
select pg_temp.patch('public.team_data(text,text)', $a$jsonb_build_object('comments', (select$a$, $b$jsonb_build_object('files', (select count(*) from app.files f where f.task_id = t.id), 'comments', (select$b$);
select pg_temp.patch('public.team_data(text,text)', $a$'docs', coalesce($a$, $b$'links', coalesce((select jsonb_agg(to_jsonb(l)) from app.links l join app.tasks a on a.id = l.from_id join app.tasks b on b.id = l.to_id where a.project_id = any (mine) and b.project_id = any (mine)), '[]'),
    'watching', coalesce((select jsonb_agg(task_id) from app.watchers where user_id = u), '[]'),
    'filters', coalesce((select jsonb_agg(to_jsonb(f) order by f.name) from app.filters f where f.project_id = any (mine) and (f.user_id = u or f.shared)), '[]'),
    'docs', coalesce($b$);
select pg_temp.patch('public.team_get(text,text,text,bigint)', $a$'about', t.about,$a$, $b$'about', t.about, 'watchers', array(select user_id from app.watchers where task_id = t.id),
      'files', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'mime', f.mime, 'size', f.size, 'user_id', f.user_id, 'at', f.at) order by f.at) from app.files f where f.task_id = t.id), '[]'),$b$);
select pg_temp.patch('public.team_get(text,text,text,bigint)', $a$order by at desc limit 30)$a$, $b$order by at desc limit 100)$b$);
select pg_temp.patch('public.team_get(text,text,text,bigint)', $a$elsif p_kind = 'log' then$a$, $b$elsif p_kind = 'plog' then
    if not app.sees(u, p_id::int) then return jsonb_build_object('error', 'You are not in this project.'); end if;
    return jsonb_build_object('log', coalesce((select jsonb_agg(to_jsonb(g) order by g.id desc) from (select * from app.log where project_id = p_id order by id desc limit 40) g), '[]'));
  elsif p_kind = 'log' then$b$);

revoke execute on all functions in schema app from public, anon, authenticated;
revoke execute on function public.file_put(text,text,bigint,text,text,text), public.file_get(text,text,uuid) from public, authenticated;
grant execute on function public.file_put(text,text,bigint,text,text,text), public.file_get(text,text,uuid) to anon;
