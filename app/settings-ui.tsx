'use client';

import { useMemo, useState } from 'react';
import { api, applyTheme, getThemeMode, setThemeMode, type ThemeMode, type View } from './client';
import { LANGS, LANG_LABELS, type Lang } from '@/lib/quiz';
import { t } from '@/lib/i18n';
import { REGIONS, regionName } from '@/lib/regions';
import { COUNTRY_CODES } from '@/lib/countries';
import { isPlaying, kick, setMusic } from './music';
import type { MeResponse } from '@/lib/shared';

type P = {
  me: MeResponse;
  go: (v: View) => void;
  refresh: () => Promise<MeResponse>;
  flash: (s: string) => void;
};

function flag(code: string): string {
  return String.fromCodePoint(...[...code].map((ch) => 127397 + ch.charCodeAt(0)));
}

export function PrefsScreen({ me, go, refresh, flash }: P) {
  const lang = me.me.lang;
  const [mode, setMode] = useState<ThemeMode>(getThemeMode());
  const [music, setMus] = useState(isPlaying());

  const countries = useMemo(() => {
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([lang], { type: 'region' });
    } catch {
      names = null;
    }
    return COUNTRY_CODES.map((c) => ({ code: c, name: names?.of(c) ?? c })).sort((a, b) =>
      a.name.localeCompare(b.name, lang),
    );
  }, [lang]);

  async function save(patch: Record<string, unknown>) {
    try {
      await api('/api/settings', { method: 'POST', body: JSON.stringify(patch) });
      await refresh();
    } catch (e) {
      flash((e as Error).message);
    }
  }

  function pickTheme(m: ThemeMode) {
    setMode(m);
    setThemeMode(m);
    applyTheme(m);
  }

  return (
    <>
      <h1>{t(lang, 'settings')}</h1>

      <h3 className="field-title">{t(lang, 'language')}</h3>
      <div className="langs wrapchips">
        {LANGS.map((l: Lang) => (
          <button key={l} className={'lang' + (lang === l ? ' on' : '')} onClick={() => save({ lang: l })}>
            {LANG_LABELS[l]}
          </button>
        ))}
      </div>

      <h3 className="field-title">{t(lang, 'theme')}</h3>
      <div className="langs">
        {(['auto', 'light', 'dark'] as ThemeMode[]).map((m) => (
          <button key={m} className={'lang' + (mode === m ? ' on' : '')} onClick={() => pickTheme(m)}>
            {t(lang, m === 'auto' ? 'themeAuto' : m === 'light' ? 'themeLight' : 'themeDark')}
          </button>
        ))}
      </div>

      <h3 className="field-title">{t(lang, 'musicLabel')}</h3>
      <div className="langs">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            className={'lang' + (music === v ? ' on' : '')}
            onClick={() => {
              setMusic(v);
              if (v) kick();
              setMus(v);
            }}
          >
            {v ? '🔊' : '🔇'}
          </button>
        ))}
      </div>

      <h3 className="field-title">{t(lang, 'countryLabel')}</h3>
      <select className="select" value={me.me.country ?? ''} onChange={(e) => save({ country: e.target.value || null })}>
        <option value="">{t(lang, 'notSet')}</option>
        {countries.map((c) => (
          <option key={c.code} value={c.code}>
            {flag(c.code)} {c.name}
          </option>
        ))}
      </select>

      <h3 className="field-title">{t(lang, 'regionLabel')}</h3>
      <select className="select" value={me.me.region ?? ''} onChange={(e) => save({ region: e.target.value || null })}>
        <option value="">{t(lang, 'notSet')}</option>
        {REGIONS.map((r) => (
          <option key={r.code} value={r.code}>
            {regionName(r, lang)}
          </option>
        ))}
      </select>
      <p className="muted small" style={{ marginTop: 10 }}>
        {t(lang, 'prefsNote')}
      </p>

      {lang === 'uz' && (
        <>
          <hr className="rule" />
          <button className="link" onClick={() => go({ name: 'settings' })}>
            {t(lang, 'ramazonPrivacy')}
          </button>
        </>
      )}
    </>
  );
}
