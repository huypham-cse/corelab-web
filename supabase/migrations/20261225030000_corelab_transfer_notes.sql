-- The code of a donation becomes its transfer note: NAME-hhmmssddmmyyyy-MESSAGE.
alter table public.donation_intents
  add column message text check (char_length(message) between 1 and 100),
  drop constraint donation_intents_code_check,
  add constraint donation_intents_code_check check (
    code ~ '^CL[A-F0-9]{16}$'
    or (code ~ '^[A-Z0-9]{2,22}-[0-9]{14}(-[A-Z0-9 ]+)?$' and char_length(code) <= 50)
  );
-- No two donations share a second, so name and time always point to one donation.
create unique index donation_intents_stamp_key on public.donation_intents (split_part(code, '-', 2)) where code like '%-%';

-- Banks drop dashes, change case, add their own text and may cut the end, so only name and time have to be found.
create function public.confirm_corelab_transfer(p_description text, p_amount integer, p_casso_id text)
returns boolean language plpgsql set search_path = '' as $$
declare
  v_text text := regexp_replace(upper(p_description), '[^A-Z0-9]', '', 'g');
  v_ids uuid[];
begin
  select array_agg(id) into v_ids
    from public.donation_intents
   where paid_at is null and amount = p_amount
     and position(split_part(code, '-', 1) || split_part(code, '-', 2) in v_text) > 0;
  if v_ids is null or cardinality(v_ids) <> 1 then
    return false;
  end if;
  update public.donation_intents set paid_at = now(), casso_id = p_casso_id where id = v_ids[1] and paid_at is null;
  return found;
exception when unique_violation then
  return false;
end;
$$;
revoke all on function public.confirm_corelab_transfer(text, integer, text) from public, anon, authenticated;
grant execute on function public.confirm_corelab_transfer(text, integer, text) to service_role;
drop function public.confirm_corelab_donation(text, integer, text);
