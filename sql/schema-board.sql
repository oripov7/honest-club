-- Reyting uchun: foydalanuvchining davlati va viloyati + hisoblash funksiyalari
alter table users add column if not exists country text;
alter table users add column if not exists region_code text;
create index if not exists users_country_idx on users (country);
create index if not exists users_region_code_idx on users (region_code);

-- Reyting ro'yxatdan o'tgan foydalanuvchilar soniga qarab hisoblanadi.
create or replace function board_countries()
returns table (code text, n bigint)
language sql stable as $$
  select country, count(*) from users where country is not null group by country order by 2 desc, 1 limit 30
$$;

create or replace function board_regions()
returns table (code text, n bigint)
language sql stable as $$
  select region_code, count(*) from users where region_code is not null group by region_code order by 2 desc, 1
$$;
