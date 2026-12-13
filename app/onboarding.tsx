'use client';

import { useMemo, useState } from 'react';
import { api } from './client';
import { LANGS, LANG_LABELS, type Lang } from '@/lib/quiz';
import { t } from '@/lib/i18n';
import { REGIONS, regionName } from '@/lib/regions';
import { COUNTRY_CODES } from '@/lib/countries';
import type { MeResponse } from '@/lib/shared';
import { Ornament, Seal } from './art';

// Davlat -> bizda mavjud til. Ro'yxatda yo'q davlatlarda til so'raladi.
const COUNTRY_LANG: Record<string, Lang> = {
  UZ: 'uz', RU: 'ru', BY: 'ru', KG: 'ru', MD: 'ru',
  US: 'en', GB: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en', IN: 'en', SG: 'en', ZA: 'en', PH: 'en', NG: 'en', PK: 'en',
  TR: 'tr', AZ: 'tr', KZ: 'kk', ID: 'id', MY: 'id',
  IR: 'fa', AF: 'fa',
  SA: 'ar', AE: 'ar', EG: 'ar', IQ: 'ar', JO: 'ar', KW: 'ar', QA: 'ar', OM: 'ar', BH: 'ar', LB: 'ar', SY: 'ar', YE: 'ar', LY: 'ar', DZ: 'ar', MA: 'ar', TN: 'ar', SD: 'ar',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', UY: 'es', PY: 'es', BO: 'es', CR: 'es', PA: 'es', DO: 'es', GT: 'es', CU: 'es',
  PT: 'pt', BR: 'pt', AO: 'pt', MZ: 'pt',
};

function flag(code: string): string {
  return String.fromCodePoint(...[...code].map((ch) => 127397 + ch.charCodeAt(0)));
}

export const ONB_KEY = 'hc_onb';

export function needsOnboarding(): boolean {
  try {
    return localStorage.getItem(ONB_KEY) !== '1';
  } catch {
    return false;
  }
}

type Step = 'country' | 'region' | 'lang';

export function Onboarding({ me, refresh, done }: { me: MeResponse; refresh: () => Promise<MeResponse>; done: () => void }) {
  const [lang, setLang] = useState<Lang>(me.me.lang);
  const [country, setCountry] = useState<string>(me.me.country ?? '');
  const [region, setRegion] = useState<string>(me.me.region ?? '');
  const [step, setStep] = useState<Step>('country');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const countries = useMemo(() => {
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([lang], { type: 'region' });
    } catch {
      names = null;
    }
    return COUNTRY_CODES.map((c) => ({ code: c, name: names?.of(c) ?? c })).sort((a, b) => a.name.localeCompare(b.name, lang));
  }, [lang]);

  async function finish(final: { lang: Lang; country: string; region: string }) {
    setBusy(true);
    setErr('');
    try {
      await api('/api/settings', {
        method: 'POST',
        body: JSON.stringify({
          lang: final.lang,
          country: final.country || null,
          region: final.country === 'UZ' && final.region ? final.region : null,
        }),
      });
      try {
        localStorage.setItem(ONB_KEY, '1');
      } catch {
        // ruxsat yo'q bo'lsa ham davom etamiz
      }
      await refresh();
      done();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  function afterCountry(c: string, r: string) {
    const auto = COUNTRY_LANG[c];
    if (auto) {
      setLang(auto);
      void finish({ lang: auto, country: c, region: r });
    } else {
      setStep('lang');
    }
  }

  function next() {
    if (step === 'country') {
      if (country === 'UZ') setStep('region');
      else afterCountry(country, '');
    } else if (step === 'region') {
      afterCountry(country, region);
    }
  }

  const nextLabel = lang === 'ru' ? 'Далее' : lang === 'uz' ? 'Davom etish' : 'Continue';
  const skipLabel = lang === 'ru' ? 'Пропустить' : lang === 'uz' ? "O'tkazib yuborish" : 'Skip';

  return (
    <>
      <div className="center-top">
        <Seal size={44} />
        <div className="brand" style={{ marginTop: 10 }}>Oakland Academy</div>
        <Ornament />
      </div>

      {step === 'country' && (
        <>
          <h1 style={{ textAlign: 'center' }}>{t(lang, 'countryLabel')}</h1>
          <select className="select" value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">{t(lang, 'notSet')}</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {flag(c.code)} {c.name}
              </option>
            ))}
          </select>
        </>
      )}

      {step === 'region' && (
        <>
          <h1 style={{ textAlign: 'center' }}>{t(lang, 'regionLabel')}</h1>
          <select className="select" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">{t(lang, 'notSet')}</option>
            {REGIONS.map((r) => (
              <option key={r.code} value={r.code}>
                {regionName(r, lang)}
              </option>
            ))}
          </select>
        </>
      )}

      {step === 'lang' && (
        <>
          <h1 style={{ textAlign: 'center' }}>{t(lang, 'language')}</h1>
          <div className="langs wrapchips">
            {LANGS.map((l: Lang) => (
              <button
                key={l}
                className={'lang' + (lang === l ? ' on' : '')}
                disabled={busy}
                onClick={() => {
                  setLang(l);
                  void finish({ lang: l, country, region });
                }}
              >
                {LANG_LABELS[l]}
              </button>
            ))}
          </div>
        </>
      )}

      {err && <p className="note">{err}</p>}

      {step !== 'lang' && (
        <div className="btns" style={{ marginTop: 20 }}>
          <button className="btn" disabled={busy || !country} onClick={next}>
            {nextLabel}
          </button>
          <button className="btn quiet" disabled={busy} onClick={() => finish({ lang, country: '', region: '' })}>
            {skipLabel}
          </button>
        </div>
      )}
    </>
  );
}
