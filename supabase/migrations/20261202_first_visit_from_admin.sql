-- Скидка на первый визит берётся из поля админки «скидка новичку» (referral_new_percent),
-- чтобы процент менялся из админки. Отдельная настройка first_visit_percent больше не используется.

grant create on schema public to app_definer;
set local role app_definer;

do $mig$
declare
  v_def text := pg_get_functiondef('public.booking_price(uuid,uuid,text,uuid,jsonb,uuid)'::regprocedure);
  v_old text := $q$v_first_pct integer := least(greatest(public.setting_int('first_visit_percent', 0), 0), 100);$q$;
  v_new text := $q$v_first_pct integer := least(greatest(public.setting_int('referral_new_percent', 0), 0), 100);$q$;
begin
  if position(v_old in v_def) = 0 then
    raise exception 'booking_price: строка first_visit_percent не найдена';
  end if;
  execute replace(v_def, v_old, v_new);
end
$mig$;

reset role;
revoke create on schema public from app_definer;

-- Строка first_visit_percent в настройках больше не используется (оставлена, ни на что не влияет).
