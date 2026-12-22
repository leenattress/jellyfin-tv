import { useState, useEffect, useCallback } from 'react'

function loadLastChannel() {
  // Range-clamped after config loads (lineup comes from config.json).
  try {
    const n = Number(localStorage.getItem('epg_last_channel'))
    return Number.isInteger(n) && n >= 0 ? n : 0
  } catch { return 0 }
}

// Guide highlight + last-tuned channel indexes, persisted across visits.
export function useChannelSelection() {
  const [selectedChannel, setSelectedChannel] = useState(loadLastChannel)
  const [lastChannel, setLastChannel] = useState(loadLastChannel)

  useEffect(() => {
    try { localStorage.setItem('epg_last_channel', String(lastChannel)) } catch { /* private mode */ }
  }, [lastChannel])

  const clampChannelIndex = useCallback((count) => {
    if (!count) return
    setSelectedChannel(s => Math.min(s, count - 1))
    setLastChannel(s => Math.min(s, count - 1))
  }, [])

  return { selectedChannel, setSelectedChannel, lastChannel, setLastChannel, clampChannelIndex }
}
