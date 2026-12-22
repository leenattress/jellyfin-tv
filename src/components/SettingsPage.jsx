import ChannelEditor from './ChannelEditor.jsx'
import GuideSection from './settings/GuideSection.jsx'
import ProgrammingSection from './settings/ProgrammingSection.jsx'
import PlaybackSection from './settings/PlaybackSection.jsx'
import TuningNoiseSection from './settings/TuningNoiseSection.jsx'
import StreamDefaultsSection from './settings/StreamDefaultsSection.jsx'
import IdentitySection from './settings/IdentitySection.jsx'

// Full settings page (footer "Settings…" button). Every section edits a
// draft seeded from the effective config (config.json merged with this
// browser's saved overrides) and saves its top-level keys through
// App.applyConfigOverride — same localStorage level as the Channels
// editor, so Export captures everything and Reset discards everything.
// Omitted keys fall back to in-code defaults (noted per field).
// Sections live in ./settings/; this file only composes the page.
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
