'use client';

import { useEffect, useMemo, useState } from 'react';
import { api, type View } from './client';
import { t } from '@/lib/i18n';
import { REGIONS, regionName } from '@/lib/regions';
import type { MeResponse } from '@/lib/shared';
import dynamic from 'next/dynamic';

const Castle = dynamic(() => import('./castle3d'), {
  ssr: false,
  loading: () => <div style={{ height: 360 }} />,
});

type Item = { code: string; n: number };
type Friend = { key: string; name: string; country: string | null; n: number; mine: boolean };
type Board = { friends?: Friend[]; countries: Item[]; regions: Item[]; myCountry: string | null; myRegion: string | null };

type P = {
  me: MeResponse;
  go: (v: View) => void;
  refresh: () => Promise<MeResponse>;
  flash: (s: string) => void;
};

function flag(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return '';
  return String.fromCodePoint(...[...code].map((ch) => 127397 + ch.charCodeAt(0)));
}

function countryName(code: string, lang: string): string {
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function BoardScreen({ me, go, flash }: P) {
  const lang = me.me.lang;
  const [data, setData] = useState<Board | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'regions' | 'countries' | 'friends'>('regions');

  function load() {
    return api<Board>('/api/board').then(setData).catch((e) => setError((e as Error).message));
  }
  useEffect(() => {
    load();
  }, []);

  async function pickRegion(code: string) {
    try {
      await api('/api/settings', { method: 'POST', body: JSON.stringify({ region: code || null }) });
      await load();
    } catch (e) {
      flash((e as Error).message);
    }
  }

  const rows = useMemo(() => {
    if (!data) return [] as { key: string; label: string; n: number; mine: boolean }[];
    if (tab === 'regions') {
      const byCode = new Map(data.regions.map((x) => [x.code, x.n]));
      return REGIONS.map((r) => ({
        key: r.code,
        label: regionName(r, lang),
        n: byCode.get(r.code) ?? 0,
        mine: data.myRegion === r.code,
      })).sort((a, b) => b.n - a.n || a.label.localeCompare(b.label));
    }
    if (tab === 'friends') {
      return (data.friends ?? []).map((x) => ({
        key: x.key,
        label: `${x.country ? flag(x.country) + ' ' : ''}${x.name}`,
        n: x.n,
        mine: x.mine,
      }));
    }
    return data.countries.map((x) => ({
      key: x.code,
      label: `${flag(x.code)} ${countryName(x.code, lang)}`.trim(),
      n: x.n,
      mine: data.myCountry === x.code,
    }));
  }, [data, tab, lang]);

  const max = Math.max(1, ...rows.map((r) => r.n));

  return (
    <>
      <button className="back" onClick={() => go({ name: 'home' })}>
        {t(lang, 'back')}
      </button>
      <h1>{t(lang, 'board')}</h1>

      <div className="langs" style={{ margin: '12px 0' }}>
        <button className={'lang' + (tab === 'regions' ? ' on' : '')} onClick={() => setTab('regions')}>
          {t(lang, 'tabRegions')}
        </button>
        <button className={'lang' + (tab === 'countries' ? ' on' : '')} onClick={() => setTab('countries')}>
          {t(lang, 'tabCountries')}
        </button>
        <button className={'lang' + (tab === 'friends' ? ' on' : '')} onClick={() => setTab('friends')}>
          {t(lang, 'tabFriends')}
        </button>
      </div>

      {error && <p className="muted">{error}</p>}
      {!data && !error && <p className="muted">{t(lang, 'loading')}</p>}

      {data && tab === 'regions' && (
        <div className="card" style={{ marginBottom: 12 }}>
          <div className="muted small" style={{ marginBottom: 6 }}>
            {t(lang, data.myRegion ? 'yourRegion' : 'pickRegion')}
          </div>
          <select className="select" value={data.myRegion ?? ''} onChange={(e) => pickRegion(e.target.value)}>
            <option value="">—</option>
            {REGIONS.map((r) => (
              <option key={r.code} value={r.code}>
                {regionName(r, lang)}
              </option>
            ))}
          </select>
        </div>
      )}

      {data && rows.every((r) => r.n === 0) && <p className="muted">{t(lang, 'boardEmpty')}</p>}

      {data && rows.some((r) => r.n > 0) && (
        <div className="castle-wrap">
          <Castle
            title={t(lang, 'board')}
            items={rows
              .filter((r) => r.n > 0)
              .map((r) => ({ key: r.key, label: r.label, sub: String(r.n), mine: r.mine }))}
          />
        </div>
      )}

      {data && (
        <div className="board">
          {rows.map((r, i) => (
            <div key={r.key} className={'board-row' + (r.mine ? ' mine' : '')}>
              <div className="board-rank">{i + 1}</div>
              <div className="grow">
                <div className="row between">
                  <span>{r.label}</span>
                  <span className="muted small">{t(lang, tab === 'friends' ? 'friendsCount' : 'people', { n: r.n })}</span>
                </div>
                <div className="board-bar">
                  <i style={{ width: `${(r.n / max) * 100}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="muted small" style={{ marginTop: 16 }}>
        {t(lang, tab === 'friends' ? 'friendsNote' : 'boardNote')}
      </p>
    </>
  );
}
