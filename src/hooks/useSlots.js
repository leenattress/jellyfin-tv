import { useState, useEffect } from 'react'

// User-configured daily slots ({ channelId, at: "HH:MM", seriesName }),
// persisted to localStorage. epg_slots supersedes the pre-rename
// epg_appointments key; the save effect below migrates saved slots.
export function useSlots() {
  const [slots, setSlots] = useState(() => {
    try { return JSON.parse(localStorage.getItem('epg_slots') || localStorage.getItem('epg_appointments') || '[]') } catch { return [] }
  })

  useEffect(() => {
    try { localStorage.setItem('epg_slots', JSON.stringify(slots)) } catch { /* private mode */ }
  }, [slots])

  return [slots, setSlots]
}
