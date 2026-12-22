import { useState } from 'react'
import Section from './Section.jsx'

export default function TuningNoiseSection({ config, onSave }) {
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
