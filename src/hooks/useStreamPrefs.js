import { useState, useCallback } from 'react'

const KEY = 'jellyfin_channels_stream_prefs'

function readInitial() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { audioLanguage: p.audioLanguage ?? null, subtitleLanguage: p.subtitleLanguage ?? null }
  } catch { return { audioLanguage: null, subtitleLanguage: null } }
}

// Per-browser audio/subtitle language preferences. Stream indexes vary
// per title, languages don't; subtitleLanguage 'off' means no subtitles.
export function useStreamPrefs() {
  const [prefs, setPrefs] = useState(readInitial)

  const updatePrefs = useCallback((partial) => {
    setPrefs(prev => {
      const next = { ...prev, ...partial }
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode */ }
      return next
    })
  }, [])

  return [prefs, updatePrefs]
}
