import { useEffect, useRef } from 'react'
import { CHANNELS } from '../lib/epg/channels.js'
import { GUIDE_STEP_MS } from '../lib/epg/guide.js'

// TV keys: ArrowUp/ArrowDown moves the highlight only (preview keeps
// playing the last tuned channel), Enter tunes the preview to the
// highlighted channel's live program, ArrowLeft/ArrowRight shifts the
// guide window by 1h. In fullscreen the guide keys are replaced:
// ArrowUp/ArrowDown tune straight to the next/previous channel (with
// static while tuning). Latest values via ref so the 1s clock tick
// does not re-subscribe the listener every render.
export function useChannelKeys({ enabled, nowPlaying, selectedChannel, onPlayLive, onSelectChannel, onShiftWindow }) {
  const latestRef = useRef({})
  useEffect(() => {
    latestRef.current = { nowPlaying, selectedChannel, onPlayLive, onSelectChannel, onShiftWindow }
  })

  useEffect(() => {
    if (!enabled) return
    const onKey = (e) => {
      const { nowPlaying: playing, selectedChannel: selected, onPlayLive: playLive, onSelectChannel: select, onShiftWindow: shift } = latestRef.current
      if (document.fullscreenElement) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
        e.preventDefault()
        const delta = e.key === 'ArrowDown' ? 1 : -1
        const base = playing?.channelIndex ?? selected
        const next = (base + delta + CHANNELS.length) % CHANNELS.length
        select(next)
        playLive(next)
        return
      }
      if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return
      if (!['ArrowDown', 'ArrowUp', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
      e.preventDefault()
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        shift(e.key === 'ArrowRight' ? GUIDE_STEP_MS : -GUIDE_STEP_MS)
        return
      }
      if (e.key === 'Enter') {
        playLive(selected)
        return
      }
      const delta = e.key === 'ArrowDown' ? 1 : -1
      select((selected + delta + CHANNELS.length) % CHANNELS.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}
