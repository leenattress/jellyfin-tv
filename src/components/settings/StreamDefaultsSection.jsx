import { useState } from 'react'
import Section from './Section.jsx'

export default function StreamDefaultsSection({ streamPrefs, onSaveStreamPrefs }) {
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
