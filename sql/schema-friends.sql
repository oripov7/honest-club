-- Xalqaro "do'stlar" reytingi: testini eng ko'p odam yechgan egalar
create or replace function board_friends()
returns table (tg_id bigint, name text, country text, n bigint)
language sql stable as $$
  select u.tg_id, u.first_name, u.country, count(distinct a.guesser_id)
  from quizzes q
  join quiz_attempts a on a.quiz_id = q.id and a.guesser_id <> q.owner_id
  join users u on u.tg_id = q.owner_id
  group by u.tg_id, u.first_name, u.country
  order by 4 desc, 1
  limit 30
$$;
