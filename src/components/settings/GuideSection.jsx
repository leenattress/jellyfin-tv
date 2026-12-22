import { useState } from 'react'
import Section from './Section.jsx'

export default function GuideSection({ config, onSave }) {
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
