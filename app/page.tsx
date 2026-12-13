'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GROUP_KINDS,
  HONESTY_NOTES,
  KIND_LABELS,
  PRIVACY_LABELS,
  PRIVACY_VALUES,
  type GroupKind,
  type GroupMember,
  type GroupResponse,
  type MeResponse,
  type Privacy,
  type SeasonInfo,
} from '@/lib/shared';

import { Onboarding, needsOnboarding } from './onboarding';
import { TabBar } from './tabbar';
import { MusicButton } from './xmas';
import { api, applyTheme, getThemeMode, tgApp, type View } from './client';
import { isRtl } from '@/lib/quiz';
import { HomeScreen, MoreScreen, Play, QuizCreate, QuizMine } from './quiz-ui';
import { BoardScreen } from './board-ui';
import { PrefsScreen } from './settings-ui';
import dynamic from 'next/dynamic';

const Castle = dynamic(() => import('./castle3d'), {
  ssr: false,
  loading: () => <div style={{ height: 360 }} />,
});

function seasonLine(s: SeasonInfo): string {
  if (s.inSeason && s.dayNumber) return `Ramazonning ${s.dayNumber}-kuni`;
  if (s.daysUntil !== null) return `Ramazonga ${s.daysUntil} kun qoldi`;
  if (!s.start) return 'Ramazon';
  return 'Ramazon yakunlandi';
}

function dayWord(n: number): string {
  return `${n} kun`;
}

export default function Page() {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [view, setView] = useState<View>({ name: 'home' });
  const [noTelegram, setNoTelegram] = useState(false);
  const [fatal, setFatal] = useState('');
  const [toast, setToast] = useState('');
  const [onb, setOnb] = useState<boolean | null>(null);
  useEffect(() => setOnb(needsOnboarding()), []);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = useCallback((text: string) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }, []);

  const refresh = useCallback(async () => {
    const data = await api<MeResponse>('/api/me');
    setMe(data);
    return data;
  }, []);

  const go = useCallback((v: View) => {
    setView(v);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const app = tgApp();
    if (!app || !app.initData) {
      setNoTelegram(true);
      return;
    }
    try {
      app.ready();
      app.expand();
      applyTheme(getThemeMode());
    } catch {
      // eski Telegram versiyalarida bu funksiyalar bo'lmasligi mumkin
    }
    (async () => {
      try {
        await refresh();
        const params = new URLSearchParams(window.location.search);
        const startParam: string = app.initDataUnsafe?.start_param ?? '';
        const quizCode = params.get('quiz') || (startParam.startsWith('quiz_') ? startParam.slice(5) : '');
        if (quizCode) {
          window.history.replaceState({}, '', '/');
          go({ name: 'play', code: quizCode.toLowerCase() });
          return;
        }
        const code = params.get('join') || (startParam.startsWith('join_') ? startParam.slice(5) : '');
        if (code) {
          try {
            const r = await api<{ id: string; already: boolean }>('/api/groups/join', {
              method: 'POST',
              body: JSON.stringify({ code }),
            });
            window.history.replaceState({}, '', '/');
            await refresh();
            go({ name: 'group', id: r.id });
            flash(r.already ? 'Siz allaqachon shu guruhdasiz' : 'Guruhga qo\'shildingiz');
          } catch (e) {
            flash((e as Error).message);
          }
        }
      } catch (e) {
        setFatal((e as Error).message);
      }
    })();
  }, [refresh, go, flash]);

  if (noTelegram) {
    return (
      <main className="wrap">
        <div className="center">
          <div className="brand">Oakland Academy</div>
          <h1>Telegram ichida oching</h1>
          <p className="muted">Bu ilova faqat Telegram orqali ishlaydi. Botimizga o&apos;tib, &laquo;Ochish&raquo; tugmasini bosing.</p>
        </div>
      </main>
    );
  }

  if (fatal) {
    return (
      <main className="wrap">
        <div className="center">
          <div className="brand">Oakland Academy</div>
          <h1>Ochilmadi</h1>
          <p className="muted">{fatal}</p>
          <button className="btn ghost" onClick={() => window.location.reload()}>
            Qayta urinish
          </button>
        </div>
      </main>
    );
  }

  if (!me) {
    return (
      <main className="wrap">
        <div className="center">
          <div className="brand">Oakland Academy</div>
          <p className="muted">Yuklanmoqda…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap">
      {view.name === 'home' && onb && <Onboarding me={me} refresh={refresh} done={() => setOnb(false)} />}
      {view.name === 'home' && onb === false && <HomeScreen me={me} refresh={refresh} go={go} flash={flash} />}
      {view.name === 'prefs' && <PrefsScreen me={me} refresh={refresh} go={go} flash={flash} />}
      {view.name === 'more' && <MoreScreen me={me} refresh={refresh} go={go} flash={flash} />}
      {view.name === 'board' && <BoardScreen me={me} refresh={refresh} go={go} flash={flash} />}
      {view.name === 'ramazon' && <Ramazon me={me} refresh={refresh} go={go} flash={flash} />}
      {view.name === 'quizCreate' && <QuizCreate me={me} refresh={refresh} go={go} flash={flash} />}
      {view.name === 'quizMine' && <QuizMine me={me} refresh={refresh} go={go} flash={flash} fresh={view.fresh} />}
      {view.name === 'play' && <Play me={me} refresh={refresh} go={go} flash={flash} code={view.code} />}
      {view.name === 'create' && <Create go={go} refresh={refresh} flash={flash} />}
      {view.name === 'settings' && <Settings me={me} go={go} refresh={refresh} flash={flash} />}
      {view.name === 'group' && <Group id={view.id} me={me} go={go} flash={flash} />}
      {onb === false && <MusicButton />}
      {onb === false && <TabBar view={view} go={go} lang={me.me.lang} />}
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}

/* ------------------------------ Bosh sahifa ------------------------------ */

type Common = {
  refresh: () => Promise<MeResponse>;
  go: (v: View) => void;
  flash: (t: string) => void;
};

function Ramazon({ me, refresh, go, flash }: Common & { me: MeResponse }) {
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState<{ text: string; source: string } | null>(null);

  async function mark(status: 'fasted' | 'excused' | 'clear') {
    setBusy(true);
    try {
      await api('/api/fast', { method: 'POST', body: JSON.stringify({ status }) });
      await refresh();
      setEditing(false);
      if (status === 'fasted') {
        setNote(HONESTY_NOTES[Math.floor(Math.random() * HONESTY_NOTES.length)]);
        tgApp()?.HapticFeedback?.notificationOccurred?.('success');
      } else {
        setNote(null);
      }
    } catch (e) {
      flash((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const status = me.todayStatus;
  const showButtons = status === null || editing;
  const canMark = me.testMode || me.season.inSeason;

  return (
    <>
      <button className="back" onClick={() => go({ name: 'more' })}>
        ‹ Orqaga
      </button>
      <div className="brand">Ramazon</div>
      <h1>Assalomu alaykum, {me.me.name}</h1>
      <p className="muted">{seasonLine(me.season)}</p>

      {me.testMode && (
        <div className="banner">Sinov rejimi: Ramazon boshlanmagan bo&apos;lsa ham bugungi kunni belgilash mumkin.</div>
      )}

      <div className="card gold">
        <h3>Bugun ro&apos;za tutdingizmi?</h3>
        {!canMark && (
          <p className="muted small">Ramazon kunlari shu yerda belgilanadi. Hozircha guruhingizni tayyorlab qo&apos;ying.</p>
        )}

        {canMark && !showButtons && (
          <>
            <p>
              {status === 'fasted' && 'Bugungi ro\'zangiz belgilandi. Alloh ro\'zangizni qabul qilsin.'}
              {status === 'excused' && 'Bugun uzrli kun sifatida belgilandi.'}
              {status === 'missed' && 'Bugun tutilmagan deb belgilangan.'}
            </p>
            <button className="link" onClick={() => setEditing(true)}>
              O&apos;zgartirish
            </button>
          </>
        )}

        {canMark && showButtons && (
          <div className="btns" style={{ marginTop: 12 }}>
            <button className="btn" disabled={busy} onClick={() => mark('fasted')}>
              Ha, tutdim
            </button>
            <button className="btn quiet" disabled={busy} onClick={() => mark('excused')}>
              Uzrli kun
            </button>
            {status !== null && (
              <button className="link" disabled={busy} onClick={() => mark('clear')}>
                Belgini olib tashlash
              </button>
            )}
          </div>
        )}

        {note && (
          <div className="note">
            <div>{note.text}</div>
            <div className="src">{note.source}</div>
          </div>
        )}
      </div>

      <h2>Guruhlarim</h2>
      {me.groups.length === 0 && (
        <p className="muted">
          Hali guruh yo&apos;q. Sinfdoshlar, kursdoshlar yoki oila uchun guruh yarating va havolani yuboring.
        </p>
      )}
      {me.groups.map((g) => (
        <div key={g.id} className="card tap" onClick={() => go({ name: 'group', id: g.id })}>
          <div className="row between">
            <div className="grow">
              <h3>{g.name}</h3>
              <div className="muted small">
                {KIND_LABELS[g.kind]} · {g.members} a&apos;zo
              </div>
            </div>
            <span className="muted">›</span>
          </div>
        </div>
      ))}

      <div className="btns" style={{ marginTop: 6 }}>
        <button className="btn ghost" onClick={() => go({ name: 'create' })}>
          Yangi guruh yaratish
        </button>
      </div>

    </>
  );
}

/* ------------------------------ Guruh yaratish ------------------------------ */

function Create({ go, refresh, flash }: Common) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<GroupKind>('friends');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      const r = await api<{ id: string }>('/api/groups', {
        method: 'POST',
        body: JSON.stringify({ name, kind }),
      });
      await refresh();
      go({ name: 'group', id: r.id });
    } catch (e) {
      flash((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <button className="back" onClick={() => go({ name: 'ramazon' })}>
        ‹ Orqaga
      </button>
      <div className="brand">Yangi guruh</div>
      <h1>Guruh yarating</h1>
      <p className="muted">Keyin havolani do&apos;stlaringizga yuborasiz, ular bir bosishda qo&apos;shiladi.</p>

      <label className="field">Guruh nomi</label>
      <input
        type="text"
        value={name}
        maxLength={60}
        placeholder="Masalan: 11-A sinf"
        onChange={(e) => setName(e.target.value)}
      />

      <label className="field">Guruh turi</label>
      <div className="chips">
        {GROUP_KINDS.map((k) => (
          <button key={k} className={'chip' + (kind === k ? ' on' : '')} onClick={() => setKind(k)}>
            {KIND_LABELS[k]}
          </button>
        ))}
      </div>

      <div className="btns" style={{ marginTop: 26 }}>
        <button className="btn" disabled={busy || name.trim().length < 2} onClick={submit}>
          Yaratish
        </button>
      </div>
    </>
  );
}

/* ------------------------------ Guruh sahifasi ------------------------------ */

function Group({ id, me, go, flash }: { id: string; me: MeResponse; go: (v: View) => void; flash: (t: string) => void }) {
  const [data, setData] = useState<GroupResponse | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'days' | 'streak'>('days');

  useEffect(() => {
    let alive = true;
    api<GroupResponse>('/api/group?id=' + encodeURIComponent(id))
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [id]);

  function inviteLink(code: string): string | null {
    if (!me.botUsername) return null;
    return `https://t.me/${me.botUsername}?start=join_${code}`;
  }

  // Oddiy ulashish (zaxira yo'l): havola matn ko'rinishida yuboriladi
  function shareFallback(g: GroupResponse['group']) {
    const link = inviteLink(g.inviteCode);
    if (!link) return flash('Bot manzili topilmadi');
    const text = `«${g.name}» guruhiga qo'shiling: ro'zani birga belgilaymiz.`;
    const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`;
    const app = tgApp();
    if (app?.openTelegramLink) app.openTelegramLink(url);
    else window.open(url, '_blank');
  }

  // Asosiy ulashish: tepasida "via @bot", tagida "Guruhga qo'shilish" tugmasi bo'lgan xabar.
  // Chatni (guruh, kanal, do'st) foydalanuvchi o'zi tanlaydi.
  async function share(g: GroupResponse['group']) {
    const app = tgApp();
    if (!app?.shareMessage || !app.isVersionAtLeast?.('8.0')) return shareFallback(g);
    try {
      const r = await api<{ id: string }>('/api/share', {
        method: 'POST',
        body: JSON.stringify({ groupId: g.id }),
      });
      app.shareMessage(r.id);
    } catch {
      shareFallback(g);
    }
  }

  async function copy(g: GroupResponse['group']) {
    const link = inviteLink(g.inviteCode);
    if (!link) return flash('Bot manzili topilmadi');
    try {
      await navigator.clipboard.writeText(link);
      flash('Havola nusxalandi');
    } catch {
      flash(link);
    }
  }

  const back = (
    <button className="back" onClick={() => go({ name: 'ramazon' })}>
      ‹ Orqaga
    </button>
  );

  if (error) {
    return (
      <>
        {back}
        <h1>Guruh ochilmadi</h1>
        <p className="muted">{error}</p>
      </>
    );
  }
  if (!data) {
    return (
      <>
        {back}
        <p className="muted">Yuklanmoqda…</p>
      </>
    );
  }

  const { group } = data;
  const sorted = [...data.members].sort((a, b) => {
    if (a.hidden !== b.hidden) return a.hidden ? 1 : -1;
    const av = (tab === 'days' ? a.fasted : a.streak) ?? 0;
    const bv = (tab === 'days' ? b.fasted : b.streak) ?? 0;
    return bv - av;
  });
  const percent = Math.round(data.threshold * 100);

  return (
    <>
      {back}
      <div className="brand">{KIND_LABELS[group.kind]}</div>
      <h1>{group.name}</h1>
      <p className="muted">{group.members} a&apos;zo</p>

      <div className="card gold">
        <div className="muted small">Guruh seriyasi</div>
        <div className="big">{dayWord(data.streak)}</div>
        <p className="muted small" style={{ marginTop: 8 }}>
          Ketma-ket nechta kunda a&apos;zolarning kamida {percent}% i belgilagan. Bugun: {data.doneTodayCount}/
          {group.members}.
        </p>
      </div>

      <div className="btns two">
        <button className="btn" onClick={() => share(group)}>
          Havolani yuborish
        </button>
        <button className="btn quiet" onClick={() => copy(group)}>
          Nusxalash
        </button>
      </div>

      <div className="tabs">
        <button className={'tab' + (tab === 'days' ? ' on' : '')} onClick={() => setTab('days')}>
          Eng ko&apos;p kun
        </button>
        <button className={'tab' + (tab === 'streak' ? ' on' : '')} onClick={() => setTab('streak')}>
          Eng uzun seriya
        </button>
      </div>

      {sorted.some((m) => !m.hidden) && (
        <div className="castle-wrap">
          <Castle
            title={group.name}
            items={sorted
              .filter((m) => !m.hidden)
              .map((m) => ({
                key: String(m.id),
                label: m.name,
                sub: `${tab === 'days' ? m.fasted ?? 0 : m.streak ?? 0} kun`,
                mine: m.isMe,
              }))}
          />
        </div>
      )}

      <div>
        {sorted.map((m, i) => (
          <Row key={m.id} m={m} rank={i + 1} tab={tab} />
        ))}
      </div>

      <p className="muted small" style={{ marginTop: 22 }}>
        Belgilar odamning o&apos;z so&apos;zi asosida yoziladi. Ro&apos;za sizning Alloh bilan o&apos;rtangizdagi ish.
      </p>
    </>
  );
}

function Row({ m, rank, tab }: { m: GroupMember; rank: number; tab: 'days' | 'streak' }) {
  if (m.hidden) {
    return (
      <div className="member">
        <div className="rank">·</div>
        <div className="grow muted">{m.name}</div>
      </div>
    );
  }
  const value = tab === 'days' ? m.fasted ?? 0 : m.streak ?? 0;
  return (
    <div className="member">
      <div className="rank">{rank}</div>
      <div className="grow">
        {m.name}
        {m.isMe && <span className="muted small"> (siz)</span>}
      </div>
      {m.doneToday !== null && <span className={'dot' + (m.doneToday ? ' on' : '')} title="Bugun" />}
      <div className="value">{value}</div>
    </div>
  );
}

/* ------------------------------ Sozlamalar ------------------------------ */

function Settings({ me, go, refresh, flash }: Common & { me: MeResponse }) {
  const [privacy, setPrivacy] = useState<Privacy>(me.me.privacy);
  const [reminders, setReminders] = useState(me.me.remindersOn);

  async function save(patch: { privacy?: Privacy; remindersOn?: boolean }) {
    try {
      await api('/api/settings', { method: 'POST', body: JSON.stringify(patch) });
      await refresh();
    } catch (e) {
      flash((e as Error).message);
    }
  }

  return (
    <>
      <button className="back" onClick={() => go({ name: 'prefs' })}>
        ‹ Orqaga
      </button>
      <div className="brand">Sozlamalar</div>
      <h1>Maxfiylik</h1>
      <p className="muted">Guruh a&apos;zolari sizning belgilaringizni qanday ko&apos;rishini o&apos;zingiz hal qilasiz.</p>

      <div style={{ marginTop: 16 }}>
        {PRIVACY_VALUES.map((p) => (
          <button
            key={p}
            className={'option' + (privacy === p ? ' on' : '')}
            onClick={() => {
              setPrivacy(p);
              save({ privacy: p });
            }}
          >
            <div className="t">{PRIVACY_LABELS[p].title}</div>
            <div className="muted small">{PRIVACY_LABELS[p].text}</div>
          </button>
        ))}
      </div>

      <h2>Eslatmalar</h2>
      <div className="card">
        <div className="row between">
          <div className="grow">
            <div className="t" style={{ fontWeight: 600 }}>
              Kunlik eslatmalar
            </div>
            <div className="muted small">Saharlik va iftor eslatmalari keyingi yangilanishda ishga tushadi.</div>
          </div>
          <button
            className={'switch' + (reminders ? ' on' : '')}
            aria-label="Eslatmalar"
            onClick={() => {
              const next = !reminders;
              setReminders(next);
              save({ remindersOn: next });
            }}
          />
        </div>
      </div>

      <h2>Nima saqlanadi</h2>
      <p className="muted small">
        Telegram ID, ismingiz, guruhlaringiz va ro&apos;za belgilaringiz. Boshqa hech narsa so&apos;ralmaydi va uchinchi
        tomonlarga berilmaydi.
      </p>
    </>
  );
}
