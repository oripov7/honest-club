import type { Lang } from './quiz';
import { EXTRA, type ExtraLang } from './langs';

type Base = { uz: string; ru: string; en: string };

const d = (uz: string, ru: string, en: string): Base => ({ uz, ru, en });

// Matnlarda {name}, {n} kabi o'rinlar bor: ular t() ichida almashtiriladi.
const S: Record<string, Base> = {
  // umumiy
  back: d('‹ Orqaga', '‹ Назад', '‹ Back'),
  prev: d('‹ Oldingisi', '‹ Назад', '‹ Previous'),
  loading: d('Yuklanmoqda…', 'Загрузка…', 'Loading…'),
  copied: d('Havola nusxalandi', 'Ссылка скопирована', 'Link copied'),
  copy: d('Nusxalash', 'Копировать', 'Copy link'),
  oops: d('Xatolik yuz berdi', 'Произошла ошибка', 'Something went wrong'),

  // bosh sahifa
  heroTitle: d('Do\'stlaring seni qanchalik taniydi?', 'Насколько хорошо тебя знают друзья?', 'How well do your friends know you?'),
  heroText: d(
    '10 ta savolga o\'zing uchun javob ber va havolani yubor. Do\'stlaring topishga harakat qiladi, natija esa sertifikatda chiqadi.',
    'Ответь на 10 вопросов о себе и отправь ссылку. Друзья будут угадывать, а результат появится на сертификате.',
    'Answer 10 questions about yourself and send the link. Friends try to guess, and the score appears on a certificate.',
  ),
  startQuiz: d('Testni boshlash', 'Начать тест', 'Start the quiz'),
  myQuiz: d('Mening testim', 'Мой тест', 'My quiz'),
  playedCount: d('{n} kishi o\'ynadi', 'Сыграли: {n}', '{n} played'),
  recreate: d('Testni qayta yaratish', 'Создать тест заново', 'Recreate the quiz'),

  // test yaratish
  createTitle: d('Sening javoblaring', 'Твои ответы', 'Your answers'),
  yourPick: d('Sen nimani tanlaysan?', 'Что выберешь ты?', 'What would you pick?'),
  quizReadyTitle: d('Test tayyor', 'Тест готов', 'Your quiz is ready'),
  quizReadyText: d('Endi havolani do\'stlaringga, guruhga yoki kanalga yubor.', 'Теперь отправь ссылку друзьям, в группу или канал.', 'Now send the link to friends, a group or a channel.'),
  shareInvite: d('Havolani yuborish', 'Отправить ссылку', 'Send the link'),
  results: d('Natijalar', 'Результаты', 'Results'),
  noAttempts: d('Hali hech kim o\'ynamagan. Havolani yuboring.', 'Пока никто не играл. Отправь ссылку.', 'Nobody has played yet. Send the link.'),
  quizLink: d('Test havolasi', 'Ссылка на тест', 'Quiz link'),

  // o'ynash
  playTitle: d('{name} haqida qanchalik bilasan?', 'Насколько хорошо ты знаешь: {name}?', 'How well do you know {name}?'),
  playText: d('{name} 10 ta savolga javob bergan. Har birida u nimani tanlaganini top.', '{name} ответил(а) на 10 вопросов. Угадай, что выбрал(а) этот человек.', '{name} answered 10 questions. Guess what they picked.'),
  playHint: d('{name} nimani tanlagan?', 'Что выбрал(а) {name}?', 'What did {name} pick?'),
  startPlay: d('Boshlash', 'Начать', 'Start'),
  ownQuizTitle: d('Bu sening testing', 'Это твой тест', 'This is your quiz'),
  ownQuizText: d('O\'z testingni yechib bo\'lmaydi. Havolani do\'stlaringga yubor.', 'Свой тест пройти нельзя. Отправь ссылку друзьям.', 'You can\'t take your own quiz. Send the link to friends.'),
  openMine: d('Mening testim', 'Мой тест', 'My quiz'),
  notFound: d('Test topilmadi', 'Тест не найден', 'Quiz not found'),
  saving: d('Hisoblanmoqda…', 'Считаем…', 'Counting…'),

  // natija
  resultTitle: d('Natijang', 'Твой результат', 'Your result'),
  resultLine: d('{score} / {total} to\'g\'ri', 'Верно: {score} из {total}', '{score} of {total} correct'),
  tier0: d('Hali tanimaydi', 'Пока не знает', 'Doesn\'t know you yet'),
  tier1: d('Tanishib boryapti', 'Узнаёт тебя', 'Getting to know you'),
  tier2: d('Yaxshi taniydi', 'Хорошо знает', 'Knows you well'),
  tier3: d('Eng yaqin do\'st', 'Самый близкий друг', 'Closest friend'),
  story: d('Storyga joylash', 'Опубликовать в истории', 'Share to story'),
  sendFriends: d('Do\'stlarga yuborish', 'Отправить друзьям', 'Send to friends'),
  download: d('Rasmni yuklab olish', 'Скачать картинку', 'Download image'),
  retry: d('Qayta urinish · {stars} Stars (≈ {sum} so\'m)', 'Попробовать снова · {stars} Stars (≈ {sum} сум)', 'Try again · {stars} Stars (≈ {sum} UZS)'),
  createOwn: d('O\'z testimni yaratish', 'Создать свой тест', 'Create my own quiz'),
  payWait: d('To\'lov tekshirilmoqda…', 'Проверяем оплату…', 'Checking the payment…'),
  payLate: d('To\'lov qabul qilindi, lekin hali yangilanmadi. Bir daqiqadan keyin qayta oching.', 'Оплата получена, но ещё не обновилась. Откройте снова через минуту.', 'Payment received but not updated yet. Reopen in a minute.'),
  payFailed: d('To\'lov amalga oshmadi', 'Оплата не прошла', 'Payment failed'),
  payUnavailable: d('To\'lov faqat Telegram ichida ishlaydi', 'Оплата работает только внутри Telegram', 'Payment works only inside Telegram'),
  storyUnavailable: d('Story uchun Telegram yangilanishi kerak. Rasm yuklab olinadi.', 'Для историй нужно обновить Telegram. Картинка скачается.', 'Update Telegram to share stories. The image will download.'),

  // ulashiladigan xabarlar
  certCaption: d('{percent}% · {g} → {o}\nDo\'stlaring seni qanchalik taniydi? Oakland Academy\'da bil.', '{percent}% · {g} → {o}\nНасколько хорошо тебя знают друзья? Узнай в Oakland Academy.', '{percent}% · {g} → {o}\nHow well do your friends know you? Find out in Oakland Academy.'),
  tryToo: d('Men ham sinab ko\'ray', 'Хочу тоже', 'Try it too'),
  storyText: d('{percent}% · Oakland Academy\n{link}', '{percent}% · Oakland Academy\n{link}', '{percent}% · Oakland Academy\n{link}'),
  inviteText: d('{name} seni testga taklif qiladi: u haqida qanchalik bilasan?\n\n10 ta savol, natija sertifikatda.', '{name} приглашает тебя на тест: насколько хорошо ты знаешь этого человека?\n\n10 вопросов, результат на сертификате.', '{name} invites you to a quiz: how well do you know them?\n\n10 questions, the score goes on a certificate.'),
  inviteTitle: d('Oakland Academy: test', 'Oakland Academy: тест', 'Oakland Academy: quiz'),
  musicLabel: d('Musiqa', 'Музыка', 'Music'),
  playBtn: d('O\'ynash', 'Играть', 'Play'),
  notifyOwner: d('Yangi natija: {name} — {percent}%', 'Новый результат: {name} — {percent}%', 'New result: {name} — {percent}%'),

  // sertifikat (rasm ichida)
  certTitle: d('Do\'stlik sertifikati', 'Сертификат дружбы', 'Certificate of Friendship'),
  certAwarded: d('Sertifikat egasi', 'Награждается', 'Awarded to'),
  certKnows: d('Qanchalik taniydi', 'Насколько знает', 'How well they know'),
  certFriend: d('Do\'st', 'Друг', 'Friend'),

  // to'lov
  invTitle: d('Qayta urinish', 'Ещё одна попытка', 'Another attempt'),
  invDesc: d('Shu testni yana bir marta yechish', 'Пройти этот тест ещё раз', 'Take this quiz one more time'),
  invLabel: d('Qayta urinish', 'Попытка', 'Attempt'),

  // bot xabarlari
  welcomeCongrats: d('Tabriklaymiz, hurmatli {name}!', 'Поздравляем, дорогой(ая) {name}!', 'Congratulations, Dear {name}!'),
  botWelcome: d(
    'Oakland Academy\n\nDo\'stlaring seni qanchalik taniydi? 10 ta savolga javob ber va havolani yubor.\n\nBoshlash uchun pastdagi tugmani bosing.',
    'Oakland Academy\n\nНасколько хорошо тебя знают друзья? Ответь на 10 вопросов и отправь ссылку.\n\nНажми кнопку ниже, чтобы начать.',
    'Oakland Academy\n\nHow well do your friends know you? Answer 10 questions and send the link.\n\nTap the button below to start.',
  ),
  botHelp: d('Oakland Academy: test tuzing, havolani yuboring, do\'stlaringiz natijasini ko\'ring.', 'Oakland Academy: создай тест, отправь ссылку и смотри результаты друзей.', 'Oakland Academy: create a quiz, send the link and see your friends\' scores.'),
  botOpen: d('Oakland Academy', 'Oakland Academy', 'Oakland Academy'),
  botQuizInvite: d('Sizni test o\'ynashga taklif qilishdi.\n\nBoshlash uchun pastdagi tugmani bosing.', 'Тебя пригласили пройти тест.\n\nНажми кнопку ниже, чтобы начать.', 'You\'ve been invited to take a quiz.\n\nTap the button below to start.'),
  botJoinInvite: d('Siz «{name}» guruhiga taklif qilindingiz.\n\nQo\'shilish uchun pastdagi tugmani bosing.', 'Тебя пригласили в группу «{name}».\n\nНажми кнопку ниже, чтобы вступить.', 'You\'ve been invited to the group "{name}".\n\nTap the button below to join.'),
  botJoinBtn: d('Guruhga qo\'shilish', 'Вступить в группу', 'Join the group'),

  // xatolar
  errAuth: d('Kirish tasdiqlanmadi. Ilovani Telegram ichidan oching.', 'Вход не подтверждён. Откройте приложение внутри Telegram.', 'Sign-in failed. Open the app inside Telegram.'),
  errAnswers: d('Hamma savolga javob bering', 'Ответьте на все вопросы', 'Please answer every question'),
  errOwn: d('O\'z testingizni yechib bo\'lmaydi', 'Свой тест пройти нельзя', 'You can\'t take your own quiz'),
  errPay: d('Qayta urinish uchun to\'lov kerak', 'Для повторной попытки нужна оплата', 'Payment is required for another attempt'),
  errBusy: d('Biroz kuting va qayta urinib ko\'ring', 'Подождите немного и повторите', 'Please wait a moment and try again'),
  errLimit: d('Testlar soni chegaraga yetdi', 'Достигнут лимит тестов', 'Quiz limit reached'),
  board: d('Reyting', 'Рейтинг', 'Leaderboard'),
  boardSub: d('Viloyatlar va davlatlar qasri', 'Замок регионов и стран', 'Castle of regions and countries'),
  tabRegions: d('Viloyatlar qasri', 'Замок регионов', 'Regions castle'),
  tabFriends: d("Do'stlar reytingi", 'Рейтинг друзей', 'Friends ranking'),
  friendsCount: d("{n} do'st", '{n} друзей', '{n} friends'),
  friendsNote: d("Testingizni nechta kishi yechganiga qarab. Faqat ismlar ko'rinadi.", 'По числу людей, решивших ваш тест. Показываются только имена.', 'Ranked by how many people solved your quiz. Only first names are shown.'),
  tabQuiz: d("Test", "Тест", "Quiz"),
  tabBoard: d("Reyting", "Рейтинг", "Ranking"),
  tabMore: d("Yana", "Ещё", "More"),
  tabSettings: d("Sozlamalar", "Настройки", "Settings"),
  moreTitle: d("Yana nimalar bor", "Ещё разделы", "More sections"),
  moreSoon: d("Tez orada: yangi bo'limlar", "Скоро: новые разделы", "Coming soon: new sections"),
  tabCountries: d('Davlatlar qasri', 'Замок стран', 'Countries castle'),
  people: d('{n} kishi', '{n} чел.', '{n} people'),
  yourRegion: d('Viloyatingiz', 'Ваш регион', 'Your region'),
  pickRegion: d('Viloyatingizni tanlang', 'Выберите свой регион', 'Pick your region'),
  yourCountry: d('Sizning davlatingiz', 'Ваша страна', 'Your country'),
  boardNote: d('Davlat taxminan aniqlanadi. Faqat davlat va viloyat saqlanadi, ismingiz ko\'rinmaydi.', 'Страна определяется приблизительно. Хранятся только страна и регион, имя не показывается.', 'Country is detected approximately. Only country and region are stored, your name is never shown.'),
  boardEmpty: d('Hozircha ma\'lumot yo\'q', 'Пока нет данных', 'No data yet'),
  castleMine: d('Do\'stlaringiz qasri', 'Замок ваших друзей', 'Your friends\' castle'),
  settings: d('Sozlamalar', 'Настройки', 'Settings'),
  language: d('Til', 'Язык', 'Language'),
  theme: d('Rejim', 'Режим', 'Theme'),
  themeAuto: d('Avto', 'Авто', 'Auto'),
  themeLight: d('Kun', 'День', 'Day'),
  themeDark: d('Tun', 'Ночь', 'Night'),
  regionLabel: d('Viloyat', 'Регион', 'Region'),
  countryLabel: d('Davlat', 'Страна', 'Country'),
  notSet: d('Tanlanmagan', 'Не выбрано', 'Not set'),
  ramazonPrivacy: d('Ramazon maxfiyligi', 'Приватность Рамадана', 'Ramadan privacy'),
  prefsNote: d('Davlat avtomatik taxmin qilinadi, noto\'g\'ri bo\'lsa o\'zingiz o\'zgartiring.', 'Страна определяется автоматически, при ошибке измените её вручную.', 'Country is guessed automatically; change it if it is wrong.'),
  comingSoon: d('Tez orada', 'Скоро', 'Coming soon'),
  ramazonSub: d('Ro\'za tracker va guruhlar', 'Трекер поста и группы', 'Fasting tracker and groups'),
  ramazonSoon: d('Ramazonga {n} kun qoldi', 'До Рамадана {n} дн.', '{n} days until Ramadan'),
  ramazonLocked: d('Ramazon boshlanganda avtomatik ochiladi', 'Откроется автоматически, когда начнётся Рамадан', 'Opens automatically when Ramadan starts'),
};

export function t(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  const entry = S[key];
  let s: string;
  if (!entry) s = key;
  else if (lang === 'uz' || lang === 'ru' || lang === 'en') s = entry[lang];
  else s = EXTRA[lang as ExtraLang]?.ui[key] ?? entry.en;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

export const I18N_KEYS = Object.keys(S);
