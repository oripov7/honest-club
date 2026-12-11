-- Reyting uchun: foydalanuvchining davlati va viloyati + hisoblash funksiyalari
alter table users add column if not exists country text;
alter table users add column if not exists region_code text;
create index if not exists users_country_idx on users (country);
create index if not exists users_region_code_idx on users (region_code);

-- Reyting testni qancha odam o'ynaganiga qarab hisoblanadi (har bir o'yinchi bir marta).
create or replace function board_countries()
returns table (code text, n bigint)
language sql stable as $$
  select u.country, count(distinct a.guesser_id)
  from quiz_attempts a join users u on u.tg_id = a.guesser_id
  where u.country is not null
  group by u.country order by 2 desc, 1 limit 30
$$;

create or replace function board_regions()
returns table (code text, n bigint)
language sql stable as $$
  select u.region_code, count(distinct a.guesser_id)
  from quiz_attempts a join users u on u.tg_id = a.guesser_id
  where u.region_code is not null
  group by u.region_code order by 2 desc, 1
$$;
