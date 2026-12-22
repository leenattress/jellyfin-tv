import { useState } from 'react'
import Section from './Section.jsx'

const DEFAULT_RATINGS = {
  0: ['U', 'G', 'TV-Y', 'TV-G'],
  1: ['PG', 'TV-PG', 'NR', 'NOT RATED'],
  2: ['12', '12A', 'PG-13', 'TV-14'],
  3: ['15', 'R'],
  4: ['18', 'NC-17', 'X', 'TV-MA'],
}

export default function ProgrammingSection({ config, onSave }) {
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
