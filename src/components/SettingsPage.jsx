import { useState } from 'react'
import ChannelEditor from './ChannelEditor.jsx'

// Full settings page (footer "Settings…" button). Every section edits a
// draft seeded from the effective config (config.json merged with this
// browser's saved overrides) and saves its top-level keys through
// App.applyConfigOverride — same localStorage level as the Channels
// editor, so Export captures everything and Reset discards everything.
// Omitted keys fall back to in-code defaults (noted per field).

const DEFAULT_RATINGS = {
  0: ['U', 'G', 'TV-Y', 'TV-G'],
  1: ['PG', 'TV-PG', 'NR', 'NOT RATED'],
  2: ['12', '12A', 'PG-13', 'TV-14'],
  3: ['15', 'R'],
  4: ['18', 'NC-17', 'X', 'TV-MA'],
}

function Section({ title, children }) {
  return (
    <section className="settings-section">
      <h3>{title}</h3>
      {children}
    </section>
  )
}

function GuideSection({ config, onSave }) {
  const [draft, setDraft] = useState(() => ({
    windowHours: config.windowHours ?? 4,
    slotMinutes: config.slotMinutes ?? 30,
    windowStartOffsetMinutes: config.windowStartOffsetMinutes ?? -30,
    guideStepHours: config.guideStepHours ?? 1,
    guideJumpHours: config.guideJumpHours ?? 3,
  }))
  const set = (k, v) => setDraft(d => ({ ...d, [k]: v }))
  const num = (label, key, hint) => (
    <label>{label}:{' '}
      <input type="number" value={draft[key]} onChange={e => set(key, e.target.value)} />{' '}
      <span className="settings-hint">{hint}</span>
    </label>
  )
  return (
    <Section title="Guide layout">
      {num('Window hours', 'windowHours', 'how much of the guide is shown')}
      {num('Slot minutes', 'slotMinutes', 'time-slot size in the guide')}
      {num('Window start offset (minutes)', 'windowStartOffsetMinutes', 'where the window anchors vs current slot')}
      {num('Step hours (◀ ▶)', 'guideStepHours', 'footer ←/→ step')}
      {num('Jump hours (▶▶)', 'guideJumpHours', 'footer jump button')}
      <div><button type="button" onClick={() => onSave({
        windowHours: Number(draft.windowHours), slotMinutes: Number(draft.slotMinutes),
        windowStartOffsetMinutes: Number(draft.windowStartOffsetMinutes),
        guideStepHours: Number(draft.guideStepHours), guideJumpHours: Number(draft.guideJumpHours),
      })}>Save guide settings</button></div>
    </Section>
  )
}

function ProgrammingSection({ config, onSave }) {
  const [draft, setDraft] = useState(() => ({
    watershedSafeMaxLevel: config.watershedSafeMaxLevel ?? 2,
    unratedLevel: config.unratedLevel ?? 1,
    fallbackMovieSec: config.fallbackMovieSec ?? 5400,
    fallbackEpisodeSec: config.fallbackEpisodeSec ?? 2580,
    minRealRuntimeSec: config.minRealRuntimeSec ?? 600,
    ratings: Object.fromEntries([0, 1, 2, 3, 4].map(l => [l, ((config.ratingLevels?.[l]) || DEFAULT_RATINGS[l]).join(', ')])),
  }))
  const set = (k, v) => setDraft(d => ({ ...d, [k]: v }))
  const levelOptions = (value, onChange, label) => (
    <label>{label}:{' '}
      <select value={value} onChange={e => onChange(Number(e.target.value))}>
        {[0, 1, 2, 3, 4].map(l => <option key={l} value={l}>Level {l}</option>)}
      </select>
    </label>
  )
  return (
    <Section title="Programming & watershed">
      {levelOptions(draft.watershedSafeMaxLevel, v => set('watershedSafeMaxLevel', v), 'Highest rating level allowed before watershed')}
      {levelOptions(draft.unratedLevel, v => set('unratedLevel', v), 'Level assumed when rating is missing')}
      <p className="settings-hint">Rating levels (comma-separated rating strings, level 0 = suitable for all):</p>
      {[0, 1, 2, 3, 4].map(l => (
        <label key={l}>Level {l}:{' '}
          <input style={{ width: 'min(34em, 90%)' }} value={draft.ratings[l]}
            onChange={e => setDraft(d => ({ ...d, ratings: { ...d.ratings, [l]: e.target.value } }))} />
        </label>
      ))}
      <label>Fallback movie runtime (seconds, when metadata missing):{' '}
        <input type="number" value={draft.fallbackMovieSec} onChange={e => set('fallbackMovieSec', e.target.value)} />
      </label>
      <label>Fallback episode runtime (seconds):{' '}
        <input type="number" value={draft.fallbackEpisodeSec} onChange={e => set('fallbackEpisodeSec', e.target.value)} />
      </label>
      <label>Minimum believable runtime (seconds; below = treated as missing):{' '}
        <input type="number" value={draft.minRealRuntimeSec} onChange={e => set('minRealRuntimeSec', e.target.value)} />
      </label>
      <div><button type="button" onClick={() => onSave({
        watershedSafeMaxLevel: Number(draft.watershedSafeMaxLevel),
        unratedLevel: Number(draft.unratedLevel),
        fallbackMovieSec: Number(draft.fallbackMovieSec),
        fallbackEpisodeSec: Number(draft.fallbackEpisodeSec),
        minRealRuntimeSec: Number(draft.minRealRuntimeSec),
        ratingLevels: Object.fromEntries(Object.entries(draft.ratings).map(([l, s]) => [
          l, String(s).split(',').map(x => x.trim().toUpperCase()).filter(Boolean),
        ])),
      })}>Save programming settings</button></div>
    </Section>
  )
}

function PlaybackSection({ config, onSave }) {
  const pb = config.playback || {}
  const [draft, setDraft] = useState(() => ({
    mode: pb.mode || 'auto',
    maxStreamingBitrate: pb.maxStreamingBitrate ?? 140000000,
    allowVideoStreamCopy: pb.allowVideoStreamCopy ?? false,
    allowAudioStreamCopy: pb.allowAudioStreamCopy ?? false,
    direct: pb.directPlayProfiles ? JSON.stringify(pb.directPlayProfiles, null, 2) : '',
    transcoding: pb.transcodingProfiles ? JSON.stringify(pb.transcodingProfiles, null, 2) : '',
  }))
  const [error, setError] = useState('')
  const set = (k, v) => setDraft(d => ({ ...d, [k]: v }))

  function parseProfiles(text, label) {
    const trimmed = String(text).trim()
    if (!trimmed) return null
    const parsed = JSON.parse(trimmed)
    if (!Array.isArray(parsed)) throw new Error(`${label} must be a JSON array (or blank for built-in defaults)`)
    return parsed
  }

  function handleSave() {
    try {
      onSave({
        playback: {
          mode: draft.mode,
          maxStreamingBitrate: Number(draft.maxStreamingBitrate),
          allowVideoStreamCopy: draft.allowVideoStreamCopy,
          allowAudioStreamCopy: draft.allowAudioStreamCopy,
          directPlayProfiles: parseProfiles(draft.direct, 'Direct-play profiles'),
          transcodingProfiles: parseProfiles(draft.transcoding, 'Transcoding profiles'),
        },
      })
      setError('')
    } catch (err) {
      setError(`Not saved: ${err.message}`)
    }
  }

  return (
    <Section title="Playback">
      <label>Mode:{' '}
        <select value={draft.mode} onChange={e => set('mode', e.target.value)}>
          <option value="auto">Auto — direct-play when supported, else transcode</option>
          <option value="transcode">Always transcode (HLS)</option>
          <option value="direct">Direct only (errors if unsupported)</option>
        </select>
      </label>
      <label>Max streaming bitrate (bits/sec, 0 = unlimited):{' '}
        <input type="number" value={draft.maxStreamingBitrate} onChange={e => set('maxStreamingBitrate', e.target.value)} />
      </label>
      <label>
        <input type="checkbox" checked={draft.allowVideoStreamCopy} onChange={e => set('allowVideoStreamCopy', e.target.checked)} /> Allow video stream copy when transcoding
      </label>
      <label>
        <input type="checkbox" checked={draft.allowAudioStreamCopy} onChange={e => set('allowAudioStreamCopy', e.target.checked)} /> Allow audio stream copy when transcoding
      </label>
      <label>Direct-play profiles (JSON array, blank = built-in defaults):
        <textarea rows="4" style={{ width: 'min(40em, 95%)' }} value={draft.direct} onChange={e => set('direct', e.target.value)} />
      </label>
      <label>Transcoding profiles (JSON array, blank = built-in defaults):
        <textarea rows="4" style={{ width: 'min(40em, 95%)' }} value={draft.transcoding} onChange={e => set('transcoding', e.target.value)} />
      </label>
      {error && <p className="channel-editor-warn">{error}</p>}
      <div><button type="button" onClick={handleSave}>Save playback settings</button></div>
    </Section>
  )
}

function TuningNoiseSection({ config, onSave }) {
  const t = config.tuningNoise || {}
  const [enabled, setEnabled] = useState(t.enabled ?? false)
  const [volume, setVolume] = useState(t.volume ?? 0.035)
  return (
    <Section title="Tuning sound">
      <label>
        <input type="checkbox" checked={enabled} onChange={e => setEnabled(e.target.checked)} /> Play channel hiss while tuning{' '}
        <span className="settings-hint">(off by default; the visual static while tuning always shows)</span>
      </label>
      <label>Hiss volume: {Math.round(Number(volume) * 100)}%{' '}
        <input type="range" min="0" max="0.2" step="0.005" value={volume} disabled={!enabled}
          onChange={e => setVolume(Number(e.target.value))} />
      </label>
      <div><button type="button" onClick={() => onSave({ tuningNoise: { enabled, volume: Number(volume) } })}>
        Save tuning sound
      </button></div>
    </Section>
  )
}

function IdentitySection({ config, onSave, serverUrl }) {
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

function StreamDefaultsSection({ streamPrefs, onSaveStreamPrefs }) {
  const [audioLanguage, setAudioLanguage] = useState(streamPrefs?.audioLanguage || '')
  const [subMode, setSubMode] = useState(streamPrefs?.subtitleLanguage === 'off' ? 'off' : streamPrefs?.subtitleLanguage ? 'lang' : 'default')
  const [subLanguage, setSubLanguage] = useState(streamPrefs?.subtitleLanguage && streamPrefs.subtitleLanguage !== 'off' ? streamPrefs.subtitleLanguage : '')
  return (
    <Section title="Audio & subtitle defaults">
      <p className="settings-hint">
        Per-browser preferences (not config.json): applied when a channel tunes, and updated
        whenever you change the Audio/Subtitles selectors under the preview. Embedded subtitles only.
      </p>
      <label>Preferred audio language (blank = server default, e.g. <code>eng</code>, <code>German</code>):{' '}
        <input value={audioLanguage} onChange={e => setAudioLanguage(e.target.value)} />
      </label>
      <label>Subtitles:{' '}
        <select value={subMode} onChange={e => setSubMode(e.target.value)}>
          <option value="default">Server default</option>
          <option value="off">Off</option>
          <option value="lang">Preferred language:</option>
        </select>{' '}
        {subMode === 'lang' && (
          <input value={subLanguage} onChange={e => setSubLanguage(e.target.value)} />
        )}
      </label>
      <div><button type="button" onClick={() => onSaveStreamPrefs({
        audioLanguage: audioLanguage.trim() || null,
        subtitleLanguage: subMode === 'off' ? 'off' : subMode === 'lang' ? (subLanguage.trim() || null) : null,
      })}>Save audio/subtitle defaults</button></div>
    </Section>
  )
}

export default function SettingsPage({ channels, movieGenres, seriesGenres, effectiveConfig, serverUrl, poolSizes, streamPrefs, onSaveStreamPrefs, onSaveChannels, onSaveSettings, onReset, onExport, onImportFile, onClose }) {
  const config = effectiveConfig || {}
  return (
    <section className="settings-page" aria-label="Settings">
      <div className="channel-editor-head">
        <h2>Settings</h2>
        <button type="button" onClick={onClose}>Close</button>
      </div>
      <p className="channel-editor-hint">
        Everything here saves in this browser (merged over config.json), applies immediately, and is
        included by Export config.json in the Channels section. Reset to config.json there discards all of it.
      </p>

      <ChannelEditor
        channels={channels}
        movieGenres={movieGenres}
        seriesGenres={seriesGenres}
        seed={config.seed ?? ''}
        watershedHour={config.watershedHour ?? 21}
        poolSizes={poolSizes}
        onSave={onSaveChannels}
        onReset={onReset}
        onExport={onExport}
        onImportFile={onImportFile}
        onClose={onClose}
      />

      <TuningNoiseSection config={config} onSave={onSaveSettings} />
      <StreamDefaultsSection streamPrefs={streamPrefs} onSaveStreamPrefs={onSaveStreamPrefs} />
      <GuideSection config={config} onSave={onSaveSettings} />
      <ProgrammingSection config={config} onSave={onSaveSettings} />
      <PlaybackSection config={config} onSave={onSaveSettings} />
      <IdentitySection config={config} onSave={onSaveSettings} serverUrl={serverUrl} />
    </section>
  )
}
