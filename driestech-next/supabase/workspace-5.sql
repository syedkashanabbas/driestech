-- DriesTech workspace, part 5: file ids are not numbers, so do_more has to look at a request first. Run after workspace-4.sql.
create or replace function public.team_do(p_secret text, p_token text, p_kind text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u int;
begin
  perform app.guard(p_secret);
  u := app.admin_of(p_token);
  if u is null then return null; end if;
  return coalesce(app.do_more(u, p_kind, p), app.do_work(u, p_kind, p), app.do_people(u, p_kind, p), app.do_daily(u, p_kind, p), app.do_extra(u, p_kind, p), jsonb_build_object('error', 'Unknown request.'));
exception
  when sqlstate 'DT001' then return jsonb_build_object('error', sqlerrm);
  when unique_violation then return jsonb_build_object('error', 'That name is already used.');
  when foreign_key_violation then return jsonb_build_object('error', 'Something you chose no longer exists. Refresh and try again.');
  when check_violation or not_null_violation or invalid_text_representation or datetime_field_overflow or invalid_datetime_format or numeric_value_out_of_range then return jsonb_build_object('error', 'Something is missing or not valid. Please check the form.');
end $$;
