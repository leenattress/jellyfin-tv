import { useState } from 'react'
import Section from './Section.jsx'

export default function IdentitySection({ config, onSave, serverUrl }) {
  const [draft, setDraft] = useState(() => ({
    serverUrl: config.serverUrl ?? serverUrl ?? '',
    clientName: config.clientName || 'jellyfin-channels',
    version: config.version || '1.0.0',
    deviceIdPrefix: config.deviceIdPrefix || 'jellyfin-channels',
    themeBackground: config.theme?.background || '#0a1428',
    themeAccent: config.theme?.accent || '#5ea8ff',
    fetchMovies: config.fetchLimits?.movies ?? 0,
    fetchSeries: config.fetchLimits?.series ?? 0,
    fetchEpisodes: config.fetchLimits?.episodes ?? 0,
  }))
  const set = (k, v) => setDraft(d => ({ ...d, [k]: v }))
  const colorOk = v => /^#[0-9a-fA-F]{6}$/.test(v)
  return (
    <Section title="Appearance & Jellyfin identity">
      <label>Server URL (pre-filled on login screen):{' '}
        <input style={{ width: 'min(26em, 90%)' }} value={draft.serverUrl} onChange={e => set('serverUrl', e.target.value)} />
      </label>
      <label>Background colour:{' '}
        <input type="color" value={colorOk(draft.themeBackground) ? draft.themeBackground : '#0a1428'} onChange={e => set('themeBackground', e.target.value)} />{' '}
        <input style={{ width: '7em' }} value={draft.themeBackground} onChange={e => set('themeBackground', e.target.value)} />
      </label>
      <label>Accent colour (focus rings, highlights):{' '}
        <input type="color" value={colorOk(draft.themeAccent) ? draft.themeAccent : '#5ea8ff'} onChange={e => set('themeAccent', e.target.value)} />{' '}
        <input style={{ width: '7em' }} value={draft.themeAccent} onChange={e => set('themeAccent', e.target.value)} />
      </label>
      <label>Client name sent to Jellyfin:{' '}
        <input value={draft.clientName} onChange={e => set('clientName', e.target.value)} />
      </label>
      <label>Client version:{' '}
        <input style={{ width: '7em' }} value={draft.version} onChange={e => set('version', e.target.value)} />
      </label>
      <label>Device ID prefix (change if same user logs in from another client):{' '}
        <input value={draft.deviceIdPrefix} onChange={e => set('deviceIdPrefix', e.target.value)} />
      </label>
      <p className="settings-hint">Fetch limits per library (0 = unlimited):</p>
      <label>Movies:{' '}<input type="number" style={{ width: '7em' }} value={draft.fetchMovies} onChange={e => set('fetchMovies', e.target.value)} /></label>{' '}
      <label>Series:{' '}<input type="number" style={{ width: '7em' }} value={draft.fetchSeries} onChange={e => set('fetchSeries', e.target.value)} /></label>{' '}
      <label>Episodes:{' '}<input type="number" style={{ width: '7em' }} value={draft.fetchEpisodes} onChange={e => set('fetchEpisodes', e.target.value)} /></label>
      <div><button type="button" onClick={() => onSave({
        serverUrl: draft.serverUrl,
        clientName: draft.clientName,
        version: draft.version,
        deviceIdPrefix: draft.deviceIdPrefix,
        theme: { background: draft.themeBackground, accent: draft.themeAccent },
        fetchLimits: {
          movies: Number(draft.fetchMovies) || 0,
          series: Number(draft.fetchSeries) || 0,
          episodes: Number(draft.fetchEpisodes) || 0,
        },
      })}>Save appearance & identity</button></div>
    </Section>
  )
}
