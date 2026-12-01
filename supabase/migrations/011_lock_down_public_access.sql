-- 011: Lock down public (anonymous) and signed-in access.
--
-- Before this migration:
--   * anon could SELECT every booking (policy public_read_booking_for_sign: using (true))
--   * anon could UPDATE every booking (public_update_booking_by_token: inquiry_token is not null
--     is true for every row)
--   * anon could read every survey
--   * ANY signed-in account had full access to every table (using (true))
--
-- After this migration:
--   * Public pages (/book/:token, /sign/:id, /survey/:bookingId) go through narrow
--     SECURITY DEFINER functions that require the exact token/id and return only
--     the fields each page shows.
--   * Anonymous users have no direct table access except reading packages.
--   * Signed-in accounts need a row in djkj.staff. Every account that exists when
--     this migration runs is added automatically, so current logins keep working.
--     New staff accounts must be added:  insert into djkj.staff (user_id) values ('<auth user id>');
--
-- Server API routes use the service role key and are unaffected (service role bypasses RLS).

begin;

-- ---------------------------------------------------------------------------
-- 1. Staff allow-list
-- ---------------------------------------------------------------------------
create table if not exists djkj.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table djkj.staff enable row level security;

-- Grandfather existing accounts ONLY on first run (empty staff list), so re-running
-- this file later never promotes accounts created after it.
insert into djkj.staff (user_id)
select id from auth.users
where not exists (select 1 from djkj.staff)
on conflict (user_id) do nothing;

create or replace function djkj.is_staff()
returns boolean
language sql
stable
security definer
set search_path = djkj, pg_temp
as $$
  select exists (select 1 from djkj.staff where user_id = auth.uid());
$$;
revoke all on function djkj.is_staff() from public;
grant execute on function djkj.is_staff() to authenticated;

drop policy if exists staff_read_self on djkj.staff;
create policy staff_read_self on djkj.staff
  for select to authenticated using (user_id = auth.uid());
grant select on djkj.staff to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Signed-in access: staff only (replaces `using (true)` policies)
-- ---------------------------------------------------------------------------
drop policy if exists "auth_full_access_clients" on djkj.clients;
create policy "auth_full_access_clients" on djkj.clients
  for all to authenticated using (djkj.is_staff()) with check (djkj.is_staff());

drop policy if exists "auth_full_access_bookings" on djkj.bookings;
create policy "auth_full_access_bookings" on djkj.bookings
  for all to authenticated using (djkj.is_staff()) with check (djkj.is_staff());

drop policy if exists "auth_full_access_email_log" on djkj.email_log;
create policy "auth_full_access_email_log" on djkj.email_log
  for all to authenticated using (djkj.is_staff()) with check (djkj.is_staff());

drop policy if exists "auth_full_access_surveys" on djkj.surveys;
create policy "auth_full_access_surveys" on djkj.surveys
  for all to authenticated using (djkj.is_staff()) with check (djkj.is_staff());

drop policy if exists "authenticated full access" on djkj.push_subscriptions;
create policy "authenticated full access" on djkj.push_subscriptions
  for all to authenticated using (djkj.is_staff()) with check (djkj.is_staff());

drop policy if exists packages_auth_all on djkj.packages;
create policy packages_auth_all on djkj.packages
  for all to authenticated using (djkj.is_staff()) with check (djkj.is_staff());

drop policy if exists messages_auth_all on djkj.messages;
create policy messages_auth_all on djkj.messages
  for all to authenticated using (djkj.is_staff()) with check (djkj.is_staff());

drop policy if exists calls_auth_all on djkj.calls;
create policy calls_auth_all on djkj.calls
  for all to authenticated using (djkj.is_staff()) with check (djkj.is_staff());

-- Signed-in non-staff may still read the public package list, like anon.
drop policy if exists packages_authenticated_read on djkj.packages;
create policy packages_authenticated_read on djkj.packages
  for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- 3. Anonymous access: remove open policies and table privileges
-- ---------------------------------------------------------------------------
drop policy if exists "public_read_booking_by_token" on djkj.bookings;
drop policy if exists "public_update_booking_by_token" on djkj.bookings;
drop policy if exists "public_read_booking_for_sign" on djkj.bookings;
drop policy if exists "public_insert_survey" on djkj.surveys;
drop policy if exists "public_read_survey" on djkj.surveys;

revoke all on djkj.clients, djkj.bookings, djkj.email_log, djkj.surveys,
              djkj.push_subscriptions, djkj.messages, djkj.calls, djkj.staff
  from anon;
revoke insert, update, delete, truncate on djkj.packages from anon;
grant select on djkj.packages to anon;

-- ---------------------------------------------------------------------------
-- 4. Narrow functions for the public pages
-- ---------------------------------------------------------------------------

-- /book/:token — load
create or replace function djkj.get_inquiry_form(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = djkj, pg_temp
as $$
  select jsonb_build_object(
    'id', b.id,
    'status', b.status,
    'clients', jsonb_build_object('name', c.name)
  )
  from djkj.bookings b
  left join djkj.clients c on c.id = b.client_id
  where b.inquiry_token = p_token;
$$;

-- /book/:token — submit (only while the inquiry is still open)
create or replace function djkj.submit_inquiry_form(p_token uuid, p_data jsonb)
returns uuid
language plpgsql
security definer
set search_path = djkj, pg_temp
as $$
declare
  v_id uuid;
  v_sms boolean := coalesce((p_data->>'sms_opt_in')::boolean, false);
begin
  if nullif(p_data->>'event_date', '') is null or nullif(p_data->>'event_type', '') is null then
    raise exception 'event_date and event_type are required' using errcode = '22023';
  end if;

  update djkj.bookings set
    status           = 'inquiry_submitted',
    event_date       = (p_data->>'event_date')::date,
    event_type       = left(p_data->>'event_type', 200),
    event_type_other = left(nullif(p_data->>'event_type_other', ''), 200),
    venue_type       = left(nullif(p_data->>'venue_type', ''), 200),
    venue            = left(nullif(p_data->>'venue', ''), 500),
    guest_count      = nullif(p_data->>'guest_count', '')::integer,
    package_name     = left(nullif(p_data->>'package_name', ''), 200),
    start_time       = nullif(p_data->>'start_time', '')::time,
    internal_notes   = left(nullif(p_data->>'internal_notes', ''), 5000),
    sms_opt_in       = v_sms,
    sms_opt_in_at    = case when v_sms then now() else null end
  where inquiry_token = p_token
    and status in ('inquiry_sent', 'inquiry_submitted')
  returning id into v_id;

  if v_id is null then
    raise exception 'inquiry not found or already submitted' using errcode = 'P0002';
  end if;
  return v_id;
end;
$$;

-- /sign/:id — load (only the fields the signing page displays)
create or replace function djkj.get_signing_booking(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = djkj, pg_temp
as $$
  select jsonb_build_object(
    'id', b.id,
    'status', b.status,
    'event_date', b.event_date,
    'event_type', b.event_type,
    'venue', b.venue,
    'start_time', b.start_time,
    'hours', b.hours,
    'package_name', b.package_name,
    'total_price', b.total_price,
    'deposit_amount', b.deposit_amount,
    'discount_amount_off', b.discount_amount_off,
    'custom_terms', b.custom_terms,
    'clients', jsonb_build_object('name', c.name)
  )
  from djkj.bookings b
  left join djkj.clients c on c.id = b.client_id
  where b.id = p_id
    and b.status <> 'cancelled';
$$;

-- /sign/:id — sign (cannot re-sign or sign a cancelled booking)
create or replace function djkj.sign_booking(p_id uuid, p_signature text)
returns void
language plpgsql
security definer
set search_path = djkj, pg_temp
as $$
declare
  v_sig text := btrim(coalesce(p_signature, ''));
begin
  if length(v_sig) < 2 or length(v_sig) > 200 then
    raise exception 'signature must be 2-200 characters' using errcode = '22023';
  end if;

  update djkj.bookings
     set status = 'signed', client_signature = v_sig, signed_at = now()
   where id = p_id
     and status not in ('signed', 'deposit_paid', 'completed', 'cancelled');

  if not found then
    raise exception 'booking not found or already signed' using errcode = 'P0002';
  end if;
end;
$$;

-- /survey/:bookingId — load
create or replace function djkj.get_survey_booking(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = djkj, pg_temp
as $$
  select jsonb_build_object(
    'id', b.id,
    'event_date', b.event_date,
    'event_type', b.event_type,
    'clients', jsonb_build_object('name', c.name),
    'already_submitted', exists (select 1 from djkj.surveys s where s.booking_id = b.id)
  )
  from djkj.bookings b
  left join djkj.clients c on c.id = b.client_id
  where b.id = p_id;
$$;

-- /survey/:bookingId — submit (one per booking; duplicate raises 23505 as before)
create or replace function djkj.submit_survey(
  p_id uuid,
  p_app_rating integer,
  p_app_comments text,
  p_dj_rating integer,
  p_dj_comments text
)
returns void
language plpgsql
security definer
set search_path = djkj, pg_temp
as $$
begin
  if p_app_rating is not null and p_app_rating not between 1 and 5 then
    raise exception 'app_rating must be 1-5' using errcode = '22023';
  end if;
  if p_dj_rating is not null and p_dj_rating not between 1 and 5 then
    raise exception 'dj_rating must be 1-5' using errcode = '22023';
  end if;
  if not exists (select 1 from djkj.bookings where id = p_id) then
    raise exception 'booking not found' using errcode = 'P0002';
  end if;

  insert into djkj.surveys (booking_id, app_rating, app_comments, dj_rating, dj_comments)
  values (p_id, p_app_rating, left(p_app_comments, 5000), p_dj_rating, left(p_dj_comments, 5000));
end;
$$;

revoke all on function djkj.get_inquiry_form(uuid) from public;
revoke all on function djkj.submit_inquiry_form(uuid, jsonb) from public;
revoke all on function djkj.get_signing_booking(uuid) from public;
revoke all on function djkj.sign_booking(uuid, text) from public;
revoke all on function djkj.get_survey_booking(uuid) from public;
revoke all on function djkj.submit_survey(uuid, integer, text, integer, text) from public;

grant execute on function djkj.get_inquiry_form(uuid) to anon, authenticated;
grant execute on function djkj.submit_inquiry_form(uuid, jsonb) to anon, authenticated;
grant execute on function djkj.get_signing_booking(uuid) to anon, authenticated;
grant execute on function djkj.sign_booking(uuid, text) to anon, authenticated;
grant execute on function djkj.get_survey_booking(uuid) to anon, authenticated;
grant execute on function djkj.submit_survey(uuid, integer, text, integer, text) to anon, authenticated;

commit;

-- Make the new functions visible to the API immediately.
notify pgrst, 'reload schema';
