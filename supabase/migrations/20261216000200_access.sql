create schema if not exists exovet_private;
revoke all on schema exovet_private from public;
grant usage on schema exovet_private to authenticated;

create function exovet_private.new_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.owners(id,display_name)
  values (new.id, left(coalesce(nullif(btrim(new.raw_user_meta_data->>'name'),''),'Владелец'),100));
  return new;
end $$;
revoke all on function exovet_private.new_owner() from public;
create trigger exovet_signup after insert on auth.users
for each row execute function exovet_private.new_owner();

-- Avoid recursive pets -> appointments -> pets policy evaluation.
create function exovet_private.owns_pet(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select from public.pets where id=p and owner_id=auth.uid());
$$;
revoke all on function exovet_private.owns_pet(uuid) from public;
grant execute on function exovet_private.owns_pet(uuid) to authenticated;

grant select on public.owners, public.doctors, public.pets, public.appointments to authenticated;
grant insert(owner_id,name,species) on public.pets to authenticated;
grant insert(pet_id,doctor_id,starts_at), update(starts_at,status,conclusion,recommendations), delete on public.appointments to authenticated;

create policy owner_profile on public.owners for select to authenticated using(id=(select auth.uid()));
create policy directory on public.doctors for select to authenticated using((select auth.uid()) is not null);
create policy pet_read on public.pets for select to authenticated using(
  owner_id=(select auth.uid()) or exists(select from public.appointments a where a.pet_id=pets.id and a.doctor_id=(select auth.uid()))
);
create policy pet_create on public.pets for insert to authenticated with check(owner_id=(select auth.uid()));
create policy visit_read on public.appointments for select to authenticated
using(doctor_id=(select auth.uid()) or exovet_private.owns_pet(pet_id));
create policy visit_create on public.appointments for insert to authenticated
with check(exovet_private.owns_pet(pet_id) and status='scheduled');
create policy visit_change on public.appointments for update to authenticated
using(status='scheduled' and (doctor_id=(select auth.uid()) or exovet_private.owns_pet(pet_id)))
with check(doctor_id=(select auth.uid()) or exovet_private.owns_pet(pet_id));
create policy visit_remove on public.appointments for delete to authenticated
using(status='cancelled' and exovet_private.owns_pet(pet_id));

create function exovet_private.validate_visit() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op='UPDATE' then
    if old.status <> 'scheduled' or new.pet_id<>old.pet_id or new.doctor_id<>old.doctor_id then
      raise exception 'immutable_visit' using errcode='42501';
    end if;
    if old.doctor_id=auth.uid() then
      if new.status<>'completed' or new.starts_at<>old.starts_at or old.starts_at>now() then
        raise exception 'invalid_completion' using errcode='42501';
      end if;
    elsif new.status not in ('scheduled','cancelled') or
          (new.status='cancelled' and new.starts_at<>old.starts_at) then
      raise exception 'invalid_owner_action' using errcode='42501';
    end if;
  end if;
  if new.status='scheduled' and (new.starts_at<=now() or new.starts_at<>date_trunc('minute',new.starts_at)) then
    raise exception 'invalid_visit_time' using errcode='23514';
  end if;
  if new.status='completed' and (length(new.conclusion)>2000 or length(new.recommendations)>2000
    or new.conclusion !~ '[^[:space:]]' or new.recommendations !~ '[^[:space:]]') then
    raise exception 'invalid_notes' using errcode='23514';
  end if;
  return new;
end $$;
create trigger validate_visit before insert or update on public.appointments
for each row execute function exovet_private.validate_visit();
alter table public.pets add constraint pet_text check (name ~ '[^[:space:]]' and species ~ '[^[:space:]]');
