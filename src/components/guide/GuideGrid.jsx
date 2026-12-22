import { useEffect, useRef, useMemo, useState, useCallback } from 'react'
import { CHANNELS } from '../../lib/epg/channels.js'
import { programsInWindow } from '../../lib/epg/schedule.js'
import { WATERSHED_HOUR } from '../../lib/epg/programming.js'
import { SLOT_MS, WINDOW_MS } from '../../lib/epg/guide.js'
import TimeRuler from './TimeRuler.jsx'
import ProgramRow from './ProgramRow.jsx'
import FocusedPanel from './FocusedPanel.jsx'
import { NowLine, WatershedLine, PastScreen } from './NowLine.jsx'

// Electronic programme guide root. Interaction model: focus is a
// channel + programme pair anchored by the programme's start time.
// ArrowLeft/Right move programme focus within the row (past the
// first programme they move into the channel rail; past either edge
// the window pages to follow), ArrowUp/Down keep the anchor time
// while changing channel (the programme at that time in the new row
// gains focus), Enter tunes the focused programme. The window also
// auto-pages forward as the now line approaches its right edge.
// Mouse hover drives the focused-details panel independently.
export default function GuideGrid({ slots, nowMs, windowStart, windowEnd, selectedChannel, playingChannel, resolvePool, onProgramClick, onSelectChannel, onShiftWindow, highlightedChannel, highlightedProgram }) {
  const rowsRef = useRef(null)
  const [hovered, setHovered] = useState(null)

  const programmesAround = useCallback((channelIndex, centreMs, spanMs = WINDOW_MS) => {
    const ch = CHANNELS[channelIndex]
    if (!ch) return []
    return programsInWindow(ch.id, resolvePool(ch.id), centreMs - spanMs, centreMs + spanMs, slots)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvePool, slots])

  const programmeAt = useCallback((channelIndex, timeMs) => {
    const list = programmesAround(channelIndex, timeMs)
    return list.find(p => timeMs >= p.startMs && timeMs < p.endMs)
      || list.find(p => p.startMs >= timeMs)
      || list[list.length - 1]
      || null
  }, [programmesAround])

  const [focusChannel, setFocusChannel] = useState(selectedChannel)
  const [focusZone, setFocusZone] = useState('grid') // 'grid' | 'rail'
  // Initial anchor: the live programme on the initially selected row.
  const [focusStart, setFocusStart] = useState(() => {
    const t = Date.now()
    return programmeAt(selectedChannel, t)?.startMs ?? t
  })

  const pct = (ms) => `${Math.max(0, Math.min(100, (ms - windowStart) / (windowEnd - windowStart) * 100))}%`
  const frac = (ms) => Math.max(0, Math.min(1, (ms - windowStart) / (windowEnd - windowStart)))

  // External selection changes (rail click, fullscreen surfing) move
  // row focus too, preserving the anchor time in the new row. Derived
  // during render (React's prop-change adjustment pattern) rather
  // than synced in an effect.
  const [prevSelectedChannel, setPrevSelectedChannel] = useState(selectedChannel)
  if (selectedChannel !== prevSelectedChannel) {
    setPrevSelectedChannel(selectedChannel)
    if (selectedChannel !== focusChannel) {
      const anchor = focusStart ?? nowMs
      const p = programmeAt(selectedChannel, anchor)
      setFocusChannel(selectedChannel)
      setFocusStart(p?.startMs ?? anchor)
    }
  }

  const anchorMs = focusStart ?? nowMs
  const focusedProgram = programmeAt(focusChannel, anchorMs)
  const focusedStart = focusedProgram?.startMs ?? anchorMs

  // Keep the highlighted row visible when surfing with ↑/↓.
  useEffect(() => {
    const container = rowsRef.current
    if (!container) return
    const row = container.querySelector(`[data-channel-index="${focusChannel}"]`)
    if (!row) return
    const { offsetTop, offsetHeight } = row
    if (offsetTop < container.scrollTop) {
      container.scrollTo({ top: offsetTop, behavior: 'smooth' })
    } else if (offsetTop + offsetHeight > container.scrollTop + container.clientHeight) {
      container.scrollTo({ top: offsetTop + offsetHeight - container.clientHeight, behavior: 'smooth' })
    }
  }, [focusChannel])

  // Page the window to keep the focused programme visible — but only
  // when focus itself moved, never fighting a manual window shift
  // from the footer buttons. Auto-page forward as the now line nears
  // the right edge.
  const prevFocusedStartRef = useRef(null)
  useEffect(() => {
    const focusMoved = prevFocusedStartRef.current !== focusedStart
    prevFocusedStartRef.current = focusedStart
    if (!focusMoved) return
    if (focusedStart < windowStart) {
      onShiftWindow?.(-Math.ceil((windowStart - focusedStart) / SLOT_MS) * SLOT_MS)
    } else if (focusedStart >= windowEnd) {
      onShiftWindow?.(Math.ceil((focusedStart - windowEnd) / SLOT_MS + 1) * SLOT_MS)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedStart, windowStart, windowEnd])

  useEffect(() => {
    if (nowMs >= windowStart && windowEnd - nowMs >= 0 && windowEnd - nowMs < SLOT_MS) {
      onShiftWindow?.(SLOT_MS)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nowMs, windowStart, windowEnd])

  const moveChannel = useCallback((delta) => {
    const next = (focusChannel + delta + CHANNELS.length) % CHANNELS.length
    const p = programmeAt(next, anchorMs)
    setFocusChannel(next)
    setFocusStart(p?.startMs ?? anchorMs)
    onSelectChannel(next)
  }, [focusChannel, anchorMs, programmeAt, onSelectChannel])

  const moveProgramme = useCallback((delta) => {
    if (focusZone === 'rail') {
      if (delta > 0) setFocusZone('grid')
      return
    }
    const list = programmesAround(focusChannel, focusedStart)
    if (delta > 0) {
      const next = list.find(p => p.startMs > focusedStart)
      if (next) setFocusStart(next.startMs)
    } else {
      const prev = [...list].reverse().find(p => p.startMs < focusedStart)
      if (prev) setFocusStart(prev.startMs)
      else setFocusZone('rail')
    }
  }, [focusZone, focusChannel, focusedStart, programmesAround])

  const activateFocused = useCallback(() => {
    const program = focusZone === 'rail'
      ? programmeAt(focusChannel, nowMs)
      : focusedProgram
    if (program) onProgramClick(program, focusChannel)
  }, [focusZone, focusChannel, focusedProgram, programmeAt, nowMs, onProgramClick])

  // Grid keyboard handling (fullscreen channel-surfing stays in
  // useChannelKeys). Guard form fields and tile-button Enter (native
  // click activation handles those).
  useEffect(() => {
    const onKey = (e) => {
      if (document.fullscreenElement) return
      if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return
      if (!['ArrowDown', 'ArrowUp', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
      if (e.key === 'Enter' && e.target?.closest?.('.guide-tile')) return
      e.preventDefault()
      if (e.key === 'ArrowDown') moveChannel(1)
      else if (e.key === 'ArrowUp') moveChannel(-1)
      else if (e.key === 'ArrowRight') moveProgramme(1)
      else if (e.key === 'ArrowLeft') moveProgramme(-1)
      else if (e.key === 'Enter') activateFocused()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [moveChannel, moveProgramme, activateFocused])

  const handleTileClick = useCallback((program, channel) => {
    const idx = CHANNELS.findIndex(c => c.id === channel.id)
    if (idx >= 0) {
      setFocusChannel(idx)
      setFocusStart(program.startMs)
      setFocusZone('grid')
      onSelectChannel(idx)
    }
    onProgramClick(program, idx >= 0 ? idx : selectedChannel)
  }, [onProgramClick, onSelectChannel, selectedChannel])

  // Browser tab-focus landing on a tile syncs guide focus to it.
  const handleTileFocus = useCallback((program, channel) => {
    const idx = CHANNELS.findIndex(c => c.id === channel.id)
    if (idx < 0) return
    setFocusChannel(idx)
    setFocusStart(program.startMs)
    setFocusZone('grid')
    onSelectChannel(idx)
  }, [onSelectChannel])

  const handleRailClick = useCallback((channelIndex) => {
    const p = programmeAt(channelIndex, anchorMs)
    setFocusChannel(channelIndex)
    setFocusStart(p?.startMs ?? anchorMs)
    setFocusZone('rail')
    onSelectChannel(channelIndex)
  }, [anchorMs, programmeAt, onSelectChannel])

  const guideSlots = useMemo(
    () => Array.from({ length: Math.max(1, Math.floor(WINDOW_MS / SLOT_MS)) }, (_, i) => windowStart + i * SLOT_MS),
    [windowStart],
  )
  const watershedMs = useMemo(() => [0, 1].map((offset) => {
    const d = new Date(windowStart)
    d.setDate(d.getDate() + offset)
    d.setHours(WATERSHED_HOUR, 0, 0, 0)
    return d.getTime()
  }).find(t => t > windowStart && t < windowEnd), [windowStart, windowEnd])

  const focusedChannelObj = CHANNELS[focusChannel]
  const panelProgram = hovered?.program
    ?? (focusZone === 'rail' ? highlightedProgram : focusedProgram)
    ?? highlightedProgram
  const panelChannel = hovered?.channel ?? focusedChannelObj ?? highlightedChannel

  return (
    <div className="guide-grid">
      <div className="guide-head">
        <div className="guide-rail-head">Channel</div>
        <TimeRuler slots={guideSlots} watershedMs={watershedMs} pct={pct} />
      </div>
      <div
        ref={rowsRef}
        className="guide-body"
        onMouseLeave={() => setHovered(null)}
      >
        <div className="guide-rows-content">
        {CHANNELS.map((ch, i) => (
          <ProgramRow
            key={ch.id}
            channel={ch}
            channelIndex={i}
            isSelected={i === selectedChannel}
            isPlaying={i === playingChannel}
            isRailFocused={focusZone === 'rail' && i === focusChannel}
            focusedStart={focusZone === 'grid' && i === focusChannel ? focusedStart : null}
            programs={programsInWindow(ch.id, resolvePool(ch.id), windowStart, windowEnd, slots)}
            windowStart={windowStart}
            windowEnd={windowEnd}
            nowMs={nowMs}
            pct={pct}
            onTileClick={handleTileClick}
            onRailClick={handleRailClick}
            onHoverProgram={setHovered}
            onFocusProgram={handleTileFocus}
          />
        ))}
        <PastScreen frac={frac(nowMs)} hidden={!(nowMs >= windowStart && nowMs <= windowEnd)} />
        <WatershedLine frac={watershedMs != null ? frac(watershedMs) : null} />
        <NowLine frac={nowMs >= windowStart && nowMs <= windowEnd ? frac(nowMs) : null} />
        </div>
      </div>
      <FocusedPanel channel={panelChannel} program={panelProgram} nowMs={nowMs} />
    </div>
  )
}
