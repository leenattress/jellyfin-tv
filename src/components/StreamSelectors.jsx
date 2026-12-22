// Audio/subtitle selectors shown under the preview when the current
// item has multiple audio tracks or embedded subtitle tracks.
// Changing either re-tunes at the same position (App.handleStreamChange)
// and updates the remembered language preferences.

function streamLabel(s) {
  const full = s.title || [s.language, s.codec].filter(Boolean).join(' · ') || `Track ${s.index}`
  // Cap display length so long server titles can't stretch the
  // controls column; full text remains in the option's title attr.
  return full.length > 32 ? `${full.slice(0, 31)}…` : full
}

function streamFullLabel(s) {
  return s.title || [s.language, s.codec].filter(Boolean).join(' · ') || `Track ${s.index}`
}

export default function StreamSelectors({ nowPlaying, onStreamChange }) {
  if (!nowPlaying || nowPlaying.isAudio) return null
  const { audioStreams, subtitleStreams } = nowPlaying
  const showAudio = audioStreams?.length > 1
  const showSubs = subtitleStreams?.length > 0
  if (!showAudio && !showSubs) return null

  return (
    <div className="stream-selectors">
      {showAudio && (
        <label>Audio:{' '}
          <select
            value={nowPlaying.audioStreamIndex ?? ''}
            onChange={e => onStreamChange?.('audio', e.target.value)}
          >
            {audioStreams.map(s => (
              <option key={s.index} value={s.index} title={streamFullLabel(s)}>{streamLabel(s)}{s.isDefault ? ' ★' : ''}</option>
            ))}
          </select>
        </label>
      )}
      {showSubs && (
        <label>Subtitles:{' '}
          <select
            value={nowPlaying.subtitleStreamIndex ?? -1}
            onChange={e => onStreamChange?.('subtitle', e.target.value)}
          >
            <option value="">Off</option>
            {subtitleStreams.map(s => (
              <option key={s.index} value={s.index} title={streamFullLabel(s)}>{streamLabel(s)}{s.isDefault ? ' ★' : ''}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  )
}
