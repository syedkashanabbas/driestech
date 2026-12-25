-- DriesTech workspace, part 4: modules, intake, backlog and cancelled states, nested pages, stickies, favourites, reactions, inbox. Run after workspace-3.sql.
create table app.modules (
  id int generated always as identity primary key, project_id int not null references app.projects on delete cascade, name text not null check (length(name) between 1 and 80), about text,
  status text not null default 'planned' check (status in ('planned','active','paused','done','cancelled')), lead_id int references app.admins on delete set null, starts date, ends date, created_at timestamptz not null default now(), check (ends >= starts)
);
create index on app.modules (project_id); create index on app.modules (lead_id);
alter table app.tasks add column module_id int references app.modules on delete set null, add column intake text check (intake in ('waiting','declined'));
create index on app.tasks (module_id);
alter table app.projects alter column flow set default '[{"id":"backlog","name":"Backlog"},{"id":"todo","name":"To do"},{"id":"doing","name":"In progress"},{"id":"review","name":"In review"},{"id":"done","name":"Done"},{"id":"cancelled","name":"Cancelled"}]';
alter table app.docs add column parent_id bigint references app.docs on delete set null;
create index on app.docs (parent_id);
alter table app.notes add column archived boolean not null default false;
create table app.stickies (id bigint generated always as identity primary key, user_id int not null references app.admins on delete cascade, body text not null default '' check (length(body) <= 4000), color int not null default 0 check (color between 0 and 5), at timestamptz not null default now());
create index on app.stickies (user_id);
create table app.favs (user_id int references app.admins on delete cascade, kind text check (kind in ('project','sprint','module','view','doc')), ref bigint, primary key (user_id, kind, ref));
create table app.reactions (comment_id bigint references app.comments on delete cascade, user_id int references app.admins on delete cascade, emoji text check (emoji in ('👍','🎉','❤️','👀','😄','🚀')), primary key (comment_id, user_id, emoji));
create index on app.reactions (user_id);
alter table app.modules enable row level security; alter table app.stickies enable row level security; alter table app.favs enable row level security; alter table app.reactions enable row level security;

create function app.do_extra(u int, k text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v bigint := case when k in ('module-save','module-delete','intake-decide','sticky-save','sticky-delete','note-set','doc-move') then (p->>'id')::bigint end; m app.modules; t app.tasks; pr app.projects; d app.docs; up bigint; hops int := 0;
begin
  case k
  when 'module-save' then
    perform app.need(u, 'sprints.manage');
    if v is null then
      if not app.sees(u, (p->>'project_id')::int) then raise exception 'You are not in this project.' using errcode = 'DT001'; end if;
      insert into app.modules (project_id, name) values ((p->>'project_id')::int, trim(p->>'name')) returning * into m;
      perform app.track(u, 'added the module ' || m.name, m.project_id);
    else
      select * into m from app.modules where id = v;
      if m.id is null or not app.sees(u, m.project_id) then raise exception 'This module does not exist.' using errcode = 'DT001'; end if;
      if p ? 'status' and p->>'status' <> m.status then perform app.track(u, 'moved the module ' || m.name || ' to ' || (p->>'status'), m.project_id); end if;
    end if;
    update app.modules set name = coalesce(trim(p->>'name'), name), about = case when p ? 'about' then nullif(left(p->>'about', 4000), '') else about end, status = coalesce(p->>'status', status),
      lead_id = case when p ? 'lead_id' then (p->>'lead_id')::int else lead_id end, starts = case when p ? 'starts' then (p->>'starts')::date else starts end, ends = case when p ? 'ends' then (p->>'ends')::date else ends end where id = m.id;
    return jsonb_build_object('ok', true, 'id', m.id);
  when 'module-delete' then
    perform app.need(u, 'sprints.manage');
    select * into m from app.modules where id = v;
    if m.id is null or not app.sees(u, m.project_id) then raise exception 'This module does not exist.' using errcode = 'DT001'; end if;
    delete from app.modules where id = v;
    perform app.track(u, 'deleted the module ' || m.name, m.project_id);
  when 'intake-add' then
    if not app.sees(u, (p->>'project_id')::int) then raise exception 'You are not in this project.' using errcode = 'DT001'; end if;
    update app.projects set next_no = next_no + 1 where id = (p->>'project_id')::int returning * into pr;
    insert into app.tasks (project_id, no, title, about, priority, creator_id, pos, intake) values (pr.id, pr.next_no - 1, trim(p->>'title'), nullif(left(p->>'about', 20000), ''), coalesce((p->>'priority')::int, 1), u, extract(epoch from now()), 'waiting') returning * into t;
    perform app.track(u, 'sent ' || pr.key || '-' || t.no || ' to intake', pr.id, t.id);
    perform app.tell(pr.lead_id, u, 'sent ' || pr.key || '-' || t.no || ' to intake ' || t.title, t.id);
    return jsonb_build_object('ok', true, 'id', t.id);
  when 'intake-decide' then
    select * into t from app.tasks where id = v;
    if t.id is null or t.intake is null or not app.sees(u, t.project_id) then raise exception 'This request does not exist any more.' using errcode = 'DT001'; end if;
    perform app.need(u, 'tasks.edit');
    select * into pr from app.projects where id = t.project_id;
    if (p->>'accept')::boolean then update app.tasks set intake = null, status = case when pr.flow @> '[{"id":"backlog"}]' then 'backlog' else 'todo' end, updated_at = now() where id = v;
    else update app.tasks set intake = 'declined', updated_at = now() where id = v; end if;
    perform app.track(u, case when (p->>'accept')::boolean then 'accepted ' else 'declined ' end || pr.key || '-' || t.no, t.project_id, t.id);
    perform app.tell(t.creator_id, u, case when (p->>'accept')::boolean then 'accepted ' else 'declined ' end || pr.key || '-' || t.no || ' ' || t.title, t.id);
  when 'sticky-save' then
    if v is null then
      if (select count(*) from app.stickies where user_id = u) >= 100 then raise exception 'You have 100 stickies. Delete one first.' using errcode = 'DT001'; end if;
      insert into app.stickies (user_id, body, color) values (u, left(coalesce(p->>'body', ''), 4000), coalesce((p->>'color')::int, 0)) returning id into v;
    else update app.stickies set body = left(coalesce(p->>'body', body), 4000), color = coalesce((p->>'color')::int, color), at = now() where id = v and user_id = u; end if;
    return jsonb_build_object('ok', true, 'id', v);
  when 'sticky-delete' then delete from app.stickies where id = v and user_id = u;
  when 'fav' then
    delete from app.favs where user_id = u and kind = p->>'kind' and ref = (p->>'ref')::bigint;
    if (p->>'on')::boolean and (select count(*) from app.favs where user_id = u) < 60 then insert into app.favs values (u, p->>'kind', (p->>'ref')::bigint); end if;
  when 'react' then
    if not exists (select 1 from app.comments c join app.tasks x on x.id = c.task_id where c.id = (p->>'comment_id')::bigint and app.sees(u, x.project_id)) then raise exception 'This comment does not exist any more.' using errcode = 'DT001'; end if;
    delete from app.reactions where comment_id = (p->>'comment_id')::bigint and user_id = u and emoji = p->>'emoji';
    if not found then insert into app.reactions values ((p->>'comment_id')::bigint, u, p->>'emoji'); end if;
  when 'note-set' then update app.notes set read = coalesce((p->>'read')::boolean, read), archived = coalesce((p->>'archived')::boolean, archived) where id = v and user_id = u;
  when 'doc-move' then
    perform app.need(u, 'docs.edit');
    select * into d from app.docs where id = v;
    if d.id is null or (d.project_id is not null and not app.sees(u, d.project_id)) then raise exception 'This page does not exist.' using errcode = 'DT001'; end if;
    up := (p->>'parent_id')::bigint;
    if up is not null and not exists (select 1 from app.docs where id = up and project_id is not distinct from d.project_id) then raise exception 'Both pages have to be in the same place.' using errcode = 'DT001'; end if;
    while up is not null and hops < 50 loop
      if up = v then raise exception 'A page cannot be inside itself.' using errcode = 'DT001'; end if;
      select parent_id into up from app.docs where id = up; hops := hops + 1;
    end loop;
    update app.docs set parent_id = (p->>'parent_id')::bigint where id = v;
  else return null;
  end case;
  return jsonb_build_object('ok', true);
end $$;

/* ---- teach the earlier functions; each text must be found exactly once ---- */
create or replace function pg_temp.patch(f text, a text, b text) returns void language plpgsql as $$
declare d text := pg_get_functiondef(f::regprocedure);
begin
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'patch: % in %', left(a, 60), f; end if;
  execute replace(d, a, b);
end $$;
select pg_temp.patch('app.do_work(int,text,jsonb)', $a$parent_id = case when p ? 'parent_id' then (p->>'parent_id')::bigint else parent_id end,$a$, $b$module_id = case when p ? 'module_id' then (p->>'module_id')::int else module_id end, parent_id = case when p ? 'parent_id' then (p->>'parent_id')::bigint else parent_id end,$b$);
select pg_temp.patch('app.do_work(int,text,jsonb)', $a$set sprint_id = (p->>'to')::int where sprint_id = v and status <> 'done';$a$, $b$set sprint_id = (p->>'to')::int where sprint_id = v and status not in ('done', 'cancelled');$b$);
select pg_temp.patch('app.track_fields(int,app.tasks,jsonb,text)', $a$if p ? 'parent_id' and$a$, $b$if p ? 'module_id' and (p->>'module_id')::int is distinct from t.module_id then perform app.track(u, case when p->>'module_id' is null then 'took ' || label || ' out of its module' else 'moved ' || label || ' to the module ' || coalesce((select name from app.modules where id = (p->>'module_id')::int and project_id = t.project_id), '') end, t.project_id, t.id); end if;
  if p ? 'starts' and (p->>'starts')::date is distinct from t.starts then perform app.track(u, 'changed the start date of ' || label || ' to ' || coalesce(p->>'starts', 'none'), t.project_id, t.id); end if;
  if p ? 'labels' and p->'labels' <> to_jsonb(t.labels) then perform app.track(u, 'changed the labels of ' || label, t.project_id, t.id); end if;
  if p ? 'parent_id' and$b$);
select pg_temp.patch('app.check_task()', $a$if new.kind = 'epic' then new.parent_id := null; end if;$a$, $b$if new.kind = 'epic' then new.parent_id := null; end if;
  if new.module_id is not null and not exists (select 1 from app.modules where id = new.module_id and project_id = new.project_id) then raise exception 'Choose a module from the same project.' using errcode = 'DT001'; end if;$b$);
select pg_temp.patch('app.do_more(int,text,jsonb)', $a$if n < 2 or n > 8 or p->'flow'->0->>'id' <> 'todo' or p->'flow'->(n - 1)->>'id' <> 'done' then raise exception 'Keep 2 to 8 columns, with the first and last one in place.' using errcode = 'DT001'; end if;$a$,
 $b$if n < 2 or n > 10 or not p->'flow' @> '[{"id":"todo"},{"id":"done"}]' then raise exception 'Keep 2 to 10 states, with To do and Done among them.' using errcode = 'DT001'; end if;$b$);
select pg_temp.patch('public.team_data(text,text)', $a$(t.status <> 'done' or t.done_at >$a$, $b$((t.status <> 'done' and (t.status <> 'cancelled' and t.intake is distinct from 'declined' or t.updated_at > now() - interval '60 days')) or t.done_at >$b$);
select pg_temp.patch('public.team_data(text,text)', $a$'watching', coalesce($a$, $b$'modules', coalesce((select jsonb_agg(to_jsonb(m) order by m.name) from app.modules m where m.project_id = any (mine)), '[]'),
    'stickies', coalesce((select jsonb_agg(to_jsonb(s) order by s.id desc) from app.stickies s where s.user_id = u), '[]'),
    'favs', coalesce((select jsonb_agg(jsonb_build_object('kind', f.kind, 'ref', f.ref)) from app.favs f where f.user_id = u), '[]'),
    'watching', coalesce($b$);
select pg_temp.patch('public.team_data(text,text)', $a$from app.notes where user_id = u order by at desc limit 40)$a$, $b$from app.notes where user_id = u and not archived order by at desc limit 100)$b$);
select pg_temp.patch('public.team_get(text,text,text,bigint)', $a$jsonb_agg(to_jsonb(c) order by c.at)$a$, $b$jsonb_agg(to_jsonb(c) || jsonb_build_object('reactions', coalesce((select jsonb_agg(jsonb_build_object('user_id', r.user_id, 'emoji', r.emoji)) from app.reactions r where r.comment_id = c.id), '[]')) order by c.at)$b$);
select pg_temp.patch('public.team_do(text,text,text,jsonb)', $a$app.do_more(u, p_kind, p),$a$, $b$app.do_more(u, p_kind, p), app.do_extra(u, p_kind, p),$b$);
revoke execute on all functions in schema app from public, anon, authenticated;
