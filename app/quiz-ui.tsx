'use client';

import { useEffect, useState } from 'react';
import { api, tgApp, type View } from './client';
import { LANGS, QUESTIONS, TOTAL, tierOf, type Lang } from '@/lib/quiz';
import { t } from '@/lib/i18n';
import { HeroArt, IconCastle, IconCompass, IconLetter, IconMoon, Ornament, Seal } from './art';
import dynamic from 'next/dynamic';

const Castle = dynamic(() => import('./castle3d'), {
  ssr: false,
  loading: () => <div style={{ height: 360 }} />,
});
import {
  buildAppLink,
  type AttemptResult,
  type MeResponse,
  type PlayInfo,
  type QuizMineData,
} from '@/lib/shared';

type P = {
  me: MeResponse;
  go: (v: View) => void;
  refresh: () => Promise<MeResponse>;
  flash: (s: string) => void;
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function certUrl(id: string): string {
  return `${window.location.origin}/api/cert/${id}.jpg`;
}

async function copyText(text: string, flash: (s: string) => void, lang: Lang) {
  try {
    await navigator.clipboard.writeText(text);
    flash(t(lang, 'copied'));
  } catch {
    flash(text);
  }
}

/* ------------------------------ Bosh sahifa ------------------------------ */

export function HomeScreen({ me, go, refresh, flash }: P) {
  const lang = me.me.lang;

  async function setLang(l: Lang) {
    try {
      await api('/api/settings', { method: 'POST', body: JSON.stringify({ lang: l }) });
      await refresh();
    } catch (e) {
      flash((e as Error).message);
    }
  }

  return (
    <>
      <div className="row between">
        <div className="brand-row">
          <Seal />
          <div className="brand">Honest Club</div>
        </div>
        <button className="gear" aria-label={t(lang, 'settings')} onClick={() => go({ name: 'prefs' })}>
          <IconCompass /> {t(lang, 'settings')}
        </button>
      </div>

      <HeroArt />
      <h1 className="hero-title">{t(lang, 'heroTitle')}</h1>
      <Ornament />
      <p className="muted" style={{ textAlign: 'center' }}>{t(lang, 'heroText')}</p>

      <div className="btns" style={{ marginTop: 20 }}>
        {me.quiz ? (
          <>
            <button className="btn" onClick={() => go({ name: 'quizMine' })}>
              {t(lang, 'myQuiz')} · {t(lang, 'playedCount', { n: me.quiz.attempts })}
            </button>
            <button className="btn quiet" onClick={() => go({ name: 'quizCreate' })}>
              {t(lang, 'recreate')}
            </button>
          </>
        ) : (
          <button className="btn" onClick={() => go({ name: 'quizCreate' })}>
            {t(lang, 'startQuiz')}
          </button>
        )}
      </div>

      <div className="card tap" style={{ marginTop: 16 }} onClick={() => go({ name: 'board' })}>
        <div className="row between">
          <span className="card-icon"><IconCastle /></span>
          <div className="grow">
            <h3>{t(lang, 'board')}</h3>
            <div className="muted small">{t(lang, 'boardSub')}</div>
          </div>
          <span className="muted">›</span>
        </div>
      </div>

      <hr className="rule" />
      <div
        className={'card tap' + (me.me.ramazonOpen ? '' : ' locked')}
        onClick={() => (me.me.ramazonOpen ? go({ name: 'ramazon' }) : flash(t(lang, 'ramazonLocked')))}
      >
        <div className="row between">
          <span className="card-icon"><IconMoon /></span>
          <div className="grow">
            <h3>
              {lang === 'ar' ? 'رمضان' : lang === 'fa' ? 'رمضان' : lang === 'ru' || lang === 'kk' ? 'Рамадан' : lang === 'uz' ? 'Ramazon' : 'Ramadan'}
              {!me.me.ramazonOpen && <span className="soon">{t(lang, 'comingSoon')}</span>}
              {!me.me.ramazonOpen && me.me.isOwner && <span className="soon owner">owner</span>}
            </h3>
            <div className="muted small">
              {me.season.daysUntil !== null && !me.me.ramazonOpen
                ? t(lang, 'ramazonSoon', { n: me.season.daysUntil })
                : t(lang, 'ramazonSub')}
            </div>
          </div>
          <span className="muted">{me.me.ramazonOpen ? '›' : '🔒'}</span>
        </div>
      </div>
    </>
  );
}

/* ------------------------------ Savollar ------------------------------ */

function Questions({
  lang,
  label,
  busy,
  onDone,
}: {
  lang: Lang;
  label: string;
  busy: boolean;
  onDone: (picks: number[]) => void;
}) {
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const q = QUESTIONS[i];

  function choose(k: number) {
    if (locked || busy) return;
    const next = [...picks];
    next[i] = k;
    setPicks(next);
    setLocked(true);
    tgApp()?.HapticFeedback?.selectionChanged?.();
    setTimeout(() => {
      setLocked(false);
      if (i < TOTAL - 1) setI(i + 1);
      else onDone(next);
    }, 220);
  }

  return (
    <>
      <div className="progress">
        <div style={{ width: `${((i + (locked ? 1 : 0)) / TOTAL) * 100}%` }} />
      </div>
      <div className="row between small muted">
        <span>
          {i + 1} / {TOTAL}
        </span>
        {i > 0 && (
          <button className="link" onClick={() => setI(i - 1)}>
            {t(lang, 'prev')}
          </button>
        )}
      </div>
      <p className="muted small" style={{ marginTop: 18 }}>
        {label}
      </p>
      <h2 style={{ marginTop: 6 }}>{q.q[lang]}</h2>
      {q.options.map((op, k) => (
        <button key={k} className={'option' + (picks[i] === k ? ' on' : '')} onClick={() => choose(k)}>
          <div className="t">{op[lang]}</div>
        </button>
      ))}
    </>
  );
}

/* ------------------------------ Test yaratish ------------------------------ */

export function QuizCreate({ me, go, refresh, flash }: P) {
  const lang = me.me.lang;
  const [busy, setBusy] = useState(false);

  async function save(answers: number[]) {
    setBusy(true);
    try {
      await api('/api/quiz', { method: 'POST', body: JSON.stringify({ answers }) });
      await refresh();
      try {
        tgApp()?.requestWriteAccess?.(); // natija haqida xabar yuborish uchun ruxsat
      } catch {
        // eski Telegram
      }
      go({ name: 'quizMine', fresh: true });
    } catch (e) {
      flash((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <button className="back" onClick={() => go({ name: 'home' })}>
        {t(lang, 'back')}
      </button>
      <div className="brand">{t(lang, 'createTitle')}</div>
      <Questions lang={lang} label={t(lang, 'yourPick')} busy={busy} onDone={save} />
    </>
  );
}

/* ------------------------------ Mening testim ------------------------------ */

export function QuizMine({ me, go, flash, fresh }: P & { fresh?: boolean }) {
  const lang = me.me.lang;
  const [data, setData] = useState<QuizMineData | null | undefined>(undefined);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api<{ quiz: QuizMineData | null }>('/api/quiz/mine')
      .then((r) => alive && setData(r.quiz))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, []);

  const back = (
    <button className="back" onClick={() => go({ name: 'home' })}>
      {t(lang, 'back')}
    </button>
  );

  if (error) {
    return (
      <>
        {back}
        <p className="muted">{error}</p>
      </>
    );
  }
  if (data === undefined) {
    return (
      <>
        {back}
        <p className="muted">{t(lang, 'loading')}</p>
      </>
    );
  }
  if (data === null) {
    return (
      <>
        {back}
        <button className="btn" onClick={() => go({ name: 'quizCreate' })}>
          {t(lang, 'startQuiz')}
        </button>
      </>
    );
  }

  const link = buildAppLink(me.botUsername, me.appShortName, `quiz_${data.code}`);

  async function invite() {
    try {
      const r = await api<{ id: string }>('/api/quiz/share', { method: 'POST', body: JSON.stringify({ kind: 'invite' }) });
      const app = tgApp();
      if (app?.shareMessage && app.isVersionAtLeast?.('8.0')) app.shareMessage(r.id);
      else if (link) copyText(link, flash, lang);
    } catch {
      if (link) copyText(link, flash, lang);
    }
  }

  return (
    <>
      {back}
      <div className="brand">{t(lang, fresh ? 'quizReadyTitle' : 'myQuiz')}</div>
      <h1>{fresh ? t(lang, 'quizReadyTitle') : t(lang, 'results')}</h1>
      {fresh && <p className="muted">{t(lang, 'quizReadyText')}</p>}

      <div className="btns two" style={{ marginTop: 14 }}>
        <button className="btn" onClick={invite}>
          {t(lang, 'shareInvite')}
        </button>
        <button className="btn quiet" disabled={!link} onClick={() => link && copyText(link, flash, lang)}>
          {t(lang, 'copy')}
        </button>
      </div>

      {data.attempts.length > 0 && (
        <div className="castle-wrap">
          <Castle
            title={t(lang, 'castleMine')}
            items={data.attempts.map((a) => ({ key: a.id, label: a.name, sub: `${a.percent}%` }))}
          />
        </div>
      )}

      <h2>{t(lang, 'results')}</h2>
      {data.attempts.length === 0 && <p className="muted">{t(lang, 'noAttempts')}</p>}
      <div>
        {data.attempts.map((a, i) => (
          <div key={a.id} className="member">
            <div className="rank">{i + 1}</div>
            <div className="grow">{a.name}</div>
            <div className="value">{a.percent}%</div>
          </div>
        ))}
      </div>

      <hr className="rule" />
      <button className="link" onClick={() => go({ name: 'quizCreate' })}>
        {t(lang, 'recreate')}
      </button>
    </>
  );
}

/* ------------------------------ O'ynash va natija ------------------------------ */

type Stage = 'loading' | 'intro' | 'questions' | 'saving' | 'result' | 'error';

export function Play({ me, go, flash, refresh, code }: P & { code: string }) {
  const lang = me.me.lang;
  const [info, setInfo] = useState<PlayInfo | null>(null);
  const [stage, setStage] = useState<Stage>('loading');
  const [error, setError] = useState('');
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    api<PlayInfo>(`/api/quiz/play?code=${encodeURIComponent(code)}`)
      .then((i) => {
        if (!alive) return;
        setInfo(i);
        if (i.isOwner) setStage('intro');
        else if (i.attempts > 0 && !i.canStart && i.last) {
          setResult(i.last);
          setStage('result');
        } else setStage('intro');
      })
      .catch((e) => {
        if (!alive) return;
        setError((e as Error).message);
        setStage('error');
      });
    return () => {
      alive = false;
    };
  }, [code]);

  const back = (
    <button className="back" onClick={() => go({ name: 'home' })}>
      {t(lang, 'back')}
    </button>
  );

  async function submit(guesses: number[]) {
    setStage('saving');
    try {
      const r = await api<AttemptResult>('/api/quiz/attempt', {
        method: 'POST',
        body: JSON.stringify({ code, guesses }),
      });
      setResult(r);
      setInfo((p) => (p ? { ...p, attempts: p.attempts + 1, canStart: false, last: r } : p));
      setStage('result');
      tgApp()?.HapticFeedback?.notificationOccurred?.('success');
    } catch (e) {
      flash((e as Error).message);
      setStage('intro');
    }
  }

  async function retry() {
    setBusy(true);
    try {
      const r = await api<{ link?: string; unlocked?: boolean }>('/api/quiz/pay', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      if (r.unlocked) {
        setStage('questions');
        return;
      }
      const app = tgApp();
      if (!app?.openInvoice || !r.link) {
        flash(t(lang, 'payUnavailable'));
        return;
      }
      app.openInvoice(r.link, async (status: string) => {
        if (status === 'paid') {
          flash(t(lang, 'payWait'));
          for (let k = 0; k < 10; k++) {
            try {
              const i = await api<PlayInfo>(`/api/quiz/play?code=${encodeURIComponent(code)}`);
              if (i.canStart) {
                setInfo(i);
                setStage('questions');
                return;
              }
            } catch {
              // yana urinamiz
            }
            await wait(1200);
          }
          flash(t(lang, 'payLate'));
        } else if (status === 'failed') {
          flash(t(lang, 'payFailed'));
        }
      });
    } catch (e) {
      flash((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (stage === 'loading' || stage === 'saving') {
    return (
      <>
        {back}
        <p className="muted">{t(lang, stage === 'saving' ? 'saving' : 'loading')}</p>
      </>
    );
  }

  if (stage === 'error' || !info) {
    return (
      <>
        {back}
        <h1>{t(lang, 'notFound')}</h1>
        <p className="muted">{error}</p>
        <button className="btn ghost" onClick={() => go({ name: 'quizCreate' })}>
          {t(lang, 'createOwn')}
        </button>
      </>
    );
  }

  if (stage === 'intro' && info.isOwner) {
    return (
      <>
        {back}
        <h1>{t(lang, 'ownQuizTitle')}</h1>
        <p className="muted">{t(lang, 'ownQuizText')}</p>
        <button className="btn" onClick={() => go({ name: 'quizMine' })}>
          {t(lang, 'openMine')}
        </button>
      </>
    );
  }

  if (stage === 'intro') {
    return (
      <>
        {back}
        <div className="brand">Honest Club</div>
        <h1>{t(lang, 'playTitle', { name: info.ownerName })}</h1>
        <p className="muted">{t(lang, 'playText', { name: info.ownerName })}</p>
        <button className="btn" style={{ marginTop: 18 }} onClick={() => setStage('questions')}>
          {t(lang, 'startPlay')}
        </button>
      </>
    );
  }

  if (stage === 'questions') {
    return (
      <>
        <div className="brand" style={{ marginBottom: 10 }}>
          {info.ownerName}
        </div>
        <Questions lang={lang} label={t(lang, 'playHint', { name: info.ownerName })} busy={false} onDone={submit} />
      </>
    );
  }

  // natija
  const res = result!;
  const app = tgApp();
  const url = certUrl(res.id);
  const botLink = buildAppLink(me.botUsername, me.appShortName) ?? '';

  async function shareStory() {
    if (app?.shareToStory && app.isVersionAtLeast?.('7.8')) {
      app.shareToStory(url, { text: t(lang, 'storyText', { percent: res.percent, link: botLink }) });
    } else {
      flash(t(lang, 'storyUnavailable'));
      download();
    }
  }

  async function sendFriends() {
    try {
      const r = await api<{ id: string }>('/api/quiz/share', {
        method: 'POST',
        body: JSON.stringify({ kind: 'result', attemptId: res.id }),
      });
      if (app?.shareMessage && app.isVersionAtLeast?.('8.0')) app.shareMessage(r.id);
      else copyText(url, flash, lang);
    } catch (e) {
      flash((e as Error).message);
    }
  }

  function download() {
    if (app?.downloadFile && app.isVersionAtLeast?.('8.0')) {
      app.downloadFile({ url, file_name: 'honest-club.jpg' });
    } else if (app?.openLink) {
      app.openLink(url);
    } else {
      window.open(url, '_blank');
    }
  }

  return (
    <>
      <div className="brand">{t(lang, 'resultTitle')}</div>
      <div className="cert-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/cert/${res.id}.jpg`} alt="" />
      </div>
      <p className="muted" style={{ textAlign: 'center' }}>
        {t(lang, 'resultLine', { score: res.score, total: res.total })} · {t(lang, `tier${tierOf(res.percent)}`)}
      </p>

      <div className="btns">
        <button className="btn" onClick={shareStory}>
          {t(lang, 'story')}
        </button>
        <button className="btn quiet" onClick={sendFriends}>
          {t(lang, 'sendFriends')}
        </button>
        <button className="btn quiet" onClick={download}>
          {t(lang, 'download')}
        </button>
        <button className="btn ghost" disabled={busy} onClick={retry}>
          {t(lang, 'retry', { stars: me.price.stars, sum: me.price.sum })}
        </button>
        <button
          className="btn gold"
          onClick={async () => {
            await refresh();
            go({ name: 'quizCreate' });
          }}
        >
          {t(lang, 'createOwn')}
        </button>
      </div>
    </>
  );
}
