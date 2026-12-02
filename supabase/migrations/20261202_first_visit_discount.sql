-- Скидка на первый визит для любого нового клиента.
-- Процент — настройка first_visit_percent (0 — выключено, расчёт как раньше).
-- Участвует в выборе «большей из скидок» наравне с промокодом, приглашением и лояльностью;
-- одна такая запись на клиента (пока есть активная/завершённая запись со скидкой FIRST_VISIT — вторую не дают).

alter table public.appointments drop constraint appointments_discount_valid;
alter table public.appointments add constraint appointments_discount_valid check (
  discount_amount >= 0
  and (discount_reason is null or discount_reason = any (array['LOYALTY', 'PROMO', 'MANUAL', 'HOLIDAY', 'REFERRAL', 'FIRST_VISIT']))
);

-- Настройка только для салона NailArtistry (база многосалонная: у других салонов скидка не включается).
insert into public.public_settings (salon_id, key, value, updated_at)
values ('b16ed57e-9a39-4b0f-83ce-76e55ec88e24', 'first_visit_percent', '10', now())
on conflict (salon_id, key) do nothing;

-- Функцией владеет служебная роль app_definer (SECURITY DEFINER) — заменяем от её имени.
-- Право создавать объекты в схеме public выдаётся ей только внутри этой транзакции и сразу отзывается.
grant create on schema public to app_definer;
set local role app_definer;

CREATE OR REPLACE FUNCTION public.booking_price(p_client_id uuid, p_service_id uuid, p_promo_code text DEFAULT NULL::text, p_exclude_appointment_id uuid DEFAULT NULL::uuid, p_addons jsonb DEFAULT NULL::jsonb, p_package_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(base_price numeric, discount_amount numeric, final_price numeric, discount_reason text, promo_code text, promo_error text, visit_number integer, loyalty_every integer, loyalty_percent integer, holiday_key text, holiday_percent integer, holiday_discount numeric, service_price numeric, addons_price numeric, addons_minutes integer, package_covered numeric, package_error text, referral_percent integer, referral_reward_id uuid)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
#variable_conflict use_column
declare
  v_service numeric;
  v_service_part numeric;
  v_addons numeric := 0;
  v_addon_min integer := 0;
  v_base numeric;
  v_every integer := greatest(public.setting_int('loyalty_every_n_visits', 0), 0);
  v_percent integer := least(greatest(public.setting_int('loyalty_discount_percent', 0), 0), 100);
  v_cap_percent integer := least(greatest(public.setting_int('max_total_discount_percent', 100), 0), 100);
  v_ref_new integer := least(greatest(public.setting_int('referral_new_percent', 0), 0), 100);
  v_first_pct integer := least(greatest(public.setting_int('first_visit_percent', 0), 0), 100);
  v_visits integer;
  v_loyalty numeric := 0;
  v_promo public.promo_codes;
  v_code text := nullif(upper(trim(coalesce(p_promo_code, ''))), '');
  v_promo_disc numeric := 0;
  v_promo_err text;
  v_today date := (now() at time zone 'Asia/Tashkent')::date;
  v_used integer;
  v_main numeric := 0;
  v_main_reason text;
  v_main_code text;
  v_hol numeric := 0;
  v_hol_key text;
  v_hol_pct integer := 0;
  v_cap numeric;
  v_pkg public.client_packages;
  v_pkg_err text;
  v_referred_by uuid;
  v_ref_disc numeric := 0;
  v_ref_pct integer := 0;
  v_reward public.referral_rewards;
  v_reward_disc numeric := 0;
  v_reward_won boolean := false;
  v_first_disc numeric := 0;
  w record;
begin
  select s.price into v_service from public.services s where s.id = p_service_id;
  v_service := coalesce(v_service, 0);
  select coalesce(sum(r.total_price), 0), coalesce(sum(r.duration_minutes), 0)::integer
    into v_addons, v_addon_min
    from public.addons_resolve(p_service_id, p_addons) r;

  -- Абонемент: услуга уже оплачена.
  v_service_part := v_service;
  if p_package_id is not null then
    select * into v_pkg from public.client_packages cp
    where cp.id = p_package_id and cp.client_id = p_client_id;
    if v_pkg.id is null
       or v_pkg.service_id <> p_service_id
       or v_pkg.status <> 'ACTIVE'
       or (v_pkg.valid_until is not null and v_pkg.valid_until < v_today)
       -- the visit of the appointment being re-priced is already taken from visits_left
       or (v_pkg.visits_left <= 0 and not exists (
             select 1 from public.appointments a
             where a.id = p_exclude_appointment_id and a.client_package_id = v_pkg.id)) then
      v_pkg_err := 'PACKAGE_NOT_AVAILABLE';
    else
      v_service_part := 0;
    end if;
  end if;
  v_base := v_service_part + v_addons;

  -- Бонус за визиты
  select count(*) into v_visits from public.appointments a
  where a.client_id = p_client_id and a.status = 'COMPLETED'
    and (p_exclude_appointment_id is null or a.id <> p_exclude_appointment_id);
  visit_number := coalesce(v_visits, 0) + 1;
  if v_every > 0 and v_percent > 0 and visit_number % v_every = 0 then
    v_loyalty := round(v_base * v_percent / 100.0);
  end if;

  -- Промокод
  if v_code is not null then
    select * into v_promo from public.promo_codes pc where pc.code = v_code;
    if v_promo.id is null or not v_promo.is_active then
      v_promo_err := 'PROMO_NOT_FOUND';
    elsif (v_promo.valid_from is not null and v_today < v_promo.valid_from)
       or (v_promo.valid_to is not null and v_today > v_promo.valid_to) then
      v_promo_err := 'PROMO_EXPIRED';
    elsif v_promo.service_id is not null and v_promo.service_id <> p_service_id then
      v_promo_err := 'PROMO_WRONG_SERVICE';
    else
      if v_promo.max_uses is not null then
        select count(*) into v_used from public.appointments a
        where a.promo_code = v_code and a.status <> 'CANCELLED'
          and (p_exclude_appointment_id is null or a.id <> p_exclude_appointment_id);
        if v_used >= v_promo.max_uses then v_promo_err := 'PROMO_LIMIT_REACHED'; end if;
      end if;
      if v_promo_err is null then
        select count(*) into v_used from public.appointments a
        where a.promo_code = v_code and a.client_id = p_client_id and a.status <> 'CANCELLED'
          and (p_exclude_appointment_id is null or a.id <> p_exclude_appointment_id);
        if v_used >= v_promo.per_client_limit then v_promo_err := 'PROMO_ALREADY_USED'; end if;
      end if;
      if v_promo_err is null then
        v_promo_disc := case
          when v_promo.discount_percent is not null then round(v_base * v_promo.discount_percent / 100.0)
          else least(v_promo.discount_amount, v_base)
        end;
      end if;
    end if;
  end if;

  -- Реферальная скидка новому клиенту: первый визит, пока нет завершённых и другой такой записи.
  select c.referred_by into v_referred_by from public.clients c where c.id = p_client_id;
  if v_referred_by is not null and v_ref_new > 0 and coalesce(v_visits, 0) = 0
     and not exists (
       select 1 from public.appointments a
       where a.client_id = p_client_id
         and a.discount_reason = 'REFERRAL' and a.referral_reward_id is null
         and a.status in ('NEW', 'CONFIRMED', 'COMPLETED')
         and (p_exclude_appointment_id is null or a.id <> p_exclude_appointment_id)) then
    v_ref_disc := round(v_base * v_ref_new / 100.0);
    v_ref_pct := v_ref_new;
  end if;

  -- Скидка на первый визит любому новому клиенту: нет завершённых визитов и другой записи с этой скидкой.
  if v_first_pct > 0 and p_client_id is not null and coalesce(v_visits, 0) = 0
     and not exists (
       select 1 from public.appointments a
       where a.client_id = p_client_id
         and a.discount_reason = 'FIRST_VISIT'
         and a.status in ('NEW', 'CONFIRMED', 'COMPLETED')
         and (p_exclude_appointment_id is null or a.id <> p_exclude_appointment_id)) then
    v_first_disc := round(v_base * v_first_pct / 100.0);
  end if;

  -- Награда пригласившему: свободная (или уже взятая этой записью).
  select * into v_reward from public.referral_rewards rr
  where rr.inviter_id = p_client_id
    and (rr.status = 'AVAILABLE'
         or (p_exclude_appointment_id is not null and rr.used_appointment_id = p_exclude_appointment_id))
  order by (rr.used_appointment_id is not distinct from p_exclude_appointment_id) desc, rr.created_at
  limit 1;
  if v_reward.id is not null then
    v_reward_disc := round(v_base * v_reward.percent / 100.0);
  end if;

  -- Большая из скидок (промокод при равенстве — клиент ввёл его сам).
  if v_promo_disc > 0 and v_promo_disc >= greatest(v_loyalty, v_ref_disc, v_reward_disc, v_first_disc) then
    v_main := v_promo_disc; v_main_reason := 'PROMO'; v_main_code := v_code;
  elsif v_ref_disc > 0 and v_ref_disc >= greatest(v_loyalty, v_reward_disc, v_first_disc) then
    v_main := v_ref_disc; v_main_reason := 'REFERRAL';
  elsif v_reward_disc > 0 and v_reward_disc >= greatest(v_loyalty, v_first_disc) then
    v_main := v_reward_disc; v_main_reason := 'REFERRAL'; v_ref_pct := v_reward.percent; v_reward_won := true;
  elsif v_first_disc > 0 and v_first_disc >= v_loyalty then
    v_main := v_first_disc; v_main_reason := 'FIRST_VISIT';
  elsif v_loyalty > 0 then
    v_main := v_loyalty; v_main_reason := 'LOYALTY';
  end if;

  select * into w from public.active_holiday_theme(p_client_id, v_today, p_exclude_appointment_id);
  if w.theme_id is not null then
    select t.key, t.discount_percent into v_hol_key, v_hol_pct from public.holiday_themes t where t.id = w.theme_id;
    v_hol := round(v_base * coalesce(v_hol_pct, 0) / 100.0);
  end if;

  v_cap := least(round(v_base * v_cap_percent / 100.0), v_base);
  v_main := least(v_main, v_cap);
  v_hol := least(v_hol, v_cap - v_main);
  if v_main <= 0 then
    v_main_reason := null;
  end if;

  base_price := v_base;
  service_price := v_service;
  addons_price := v_addons;
  addons_minutes := v_addon_min;
  package_covered := v_service - v_service_part;
  package_error := v_pkg_err;
  loyalty_every := v_every;
  loyalty_percent := v_percent;
  promo_error := v_promo_err;
  promo_code := case when v_main_reason = 'PROMO' then v_main_code end;
  referral_percent := case when v_main_reason = 'REFERRAL' then v_ref_pct else 0 end;
  referral_reward_id := case when v_reward_won and v_main > 0 then v_reward.id end;
  holiday_key := v_hol_key;
  holiday_percent := coalesce(v_hol_pct, 0);
  holiday_discount := v_hol;
  discount_amount := v_main + v_hol;
  discount_reason := case when v_main > 0 then v_main_reason when v_hol > 0 then 'HOLIDAY' end;
  final_price := greatest(v_base - discount_amount, 0);
  return next;
end $function$;

reset role;
revoke create on schema public from app_definer;
