import { useEffect, useRef } from 'react'
import { CHANNELS } from '../lib/epg/channels.js'

// Fullscreen-only channel surfing: ArrowUp/ArrowDown tune straight to
// the next/previous channel live (with tuning static). Non-fullscreen
// guide navigation (cell focus, window paging, Enter-to-tune) is owned
// by GuideGrid. Latest values via ref so the 1s clock tick does not
// re-subscribe the listener every render.
export function useChannelKeys({ enabled, nowPlaying, selectedChannel, onPlayLive, onSelectChannel }) {
  const latestRef = useRef({})
  useEffect(() => {
    latestRef.current = { nowPlaying, selectedChannel, onPlayLive, onSelectChannel }
  })

  useEffect(() => {
    if (!enabled) return
    const onKey = (e) => {
      if (!document.fullscreenElement) return
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
      e.preventDefault()
      const { nowPlaying: playing, selectedChannel: selected, onPlayLive: playLive, onSelectChannel: select } = latestRef.current
      const delta = e.key === 'ArrowDown' ? 1 : -1
      const base = playing?.channelIndex ?? selected
      const next = (base + delta + CHANNELS.length) % CHANNELS.length
      select(next)
      playLive(next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}
