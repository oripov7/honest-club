-- =====================================================================
-- HONEST CLUB: TEST O'YINI UCHUN QO'SHIMCHA JADVALLAR (2-QADAM)
-- Supabase > SQL Editor > New query ga to'liq nusxalab joylashtiring va "Run" bosing.
-- Mavjud ma'lumotlarga tegmaydi, qayta ishga tushirsangiz ham xavfsiz.
-- =====================================================================

-- 1. TESTLAR: egasi o'z javoblarini shu yerga yozadi
create table if not exists quizzes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique
    default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  owner_id bigint not null references users(tg_id) on delete cascade,
  answers jsonb not null,
  lang text not null default 'uz',
  created_at timestamptz not null default now()
);

create index if not exists quizzes_owner_idx on quizzes(owner_id, created_at desc);


-- 2. URINISHLAR: do'st tahmin qilgan javoblar va natija (sertifikat shu yozuvdan olinadi)
create table if not exists quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references quizzes(id) on delete cascade,
  guesser_id bigint not null references users(tg_id) on delete cascade,
  attempt_no int not null default 1,
  guesses jsonb not null,
  score int not null,
  total int not null,
  lang text not null default 'uz',
  created_at timestamptz not null default now(),
  unique (quiz_id, guesser_id, attempt_no)
);

create index if not exists quiz_attempts_quiz_idx on quiz_attempts(quiz_id, score desc);


-- 3. TO'LANGAN QAYTA URINISHLAR (Telegram Stars). Bir to'lov = bir qayta urinish.
create table if not exists quiz_unlocks (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references quizzes(id) on delete cascade,
  user_id bigint not null references users(tg_id) on delete cascade,
  charge_id text not null unique,
  stars int not null,
  used boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists quiz_unlocks_lookup_idx on quiz_unlocks(quiz_id, user_id, used);


-- Xavfsizlik "qulfi": tashqaridan hech kim o'qiy olmaydi, faqat bizning server.
alter table quizzes enable row level security;
alter table quiz_attempts enable row level security;
alter table quiz_unlocks enable row level security;
