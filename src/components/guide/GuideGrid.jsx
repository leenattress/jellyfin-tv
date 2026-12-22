import { useEffect, useRef, useMemo, useState } from 'react'
import { CHANNELS } from '../../lib/epg/channels.js'
import { programsInWindow } from '../../lib/epg/schedule.js'
import { WATERSHED_HOUR } from '../../lib/epg/programming.js'
import { SLOT_MS, WINDOW_MS } from '../../lib/epg/guide.js'
import TimeRuler from './TimeRuler.jsx'
import ProgramRow from './ProgramRow.jsx'
import FocusedPanel from './FocusedPanel.jsx'
import { NowLine, WatershedLine } from './NowLine.jsx'

// Electronic programme guide root: rail header + time ruler on top, a
// vertically scrolling stack of programme rows (with single now /
// watershed overlay lines spanning the row area), and a focused-
// programme details strip pinned at the bottom. Hovering or tabbing
// to a tile drives the details strip; clicking a tile tunes it.
export default function GuideGrid({ slots, nowMs, windowStart, windowEnd, selectedChannel, playingChannel, resolvePool, onProgramClick, onSelectChannel, highlightedChannel, highlightedProgram }) {
  const rowsRef = useRef(null)
  const [hovered, setHovered] = useState(null)

  // Keep the highlighted row visible when surfing with ↑/↓.
  useEffect(() => {
    const container = rowsRef.current
    if (!container) return
    const row = container.querySelector(`[data-channel-index="${selectedChannel}"]`)
    if (!row) return
    const { offsetTop, offsetHeight } = row
    if (offsetTop < container.scrollTop) {
      container.scrollTo({ top: offsetTop, behavior: 'smooth' })
    } else if (offsetTop + offsetHeight > container.scrollTop + container.clientHeight) {
      container.scrollTo({ top: offsetTop + offsetHeight - container.clientHeight, behavior: 'smooth' })
    }
  }, [selectedChannel])

  const pct = (ms) => `${Math.max(0, Math.min(100, (ms - windowStart) / (windowEnd - windowStart) * 100))}%`
  const frac = (ms) => Math.max(0, Math.min(1, (ms - windowStart) / (windowEnd - windowStart)))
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

  const focusedChannel = hovered?.channel ?? highlightedChannel
  const focusedProgram = hovered?.program ?? highlightedProgram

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
            programs={programsInWindow(ch.id, resolvePool(ch.id), windowStart, windowEnd, slots)}
            windowStart={windowStart}
            windowEnd={windowEnd}
            nowMs={nowMs}
            pct={pct}
            onProgramClick={onProgramClick}
            onSelectChannel={onSelectChannel}
            onHoverProgram={setHovered}
          />
        ))}
        <WatershedLine frac={watershedMs != null ? frac(watershedMs) : null} />
        <NowLine frac={nowMs >= windowStart && nowMs <= windowEnd ? frac(nowMs) : null} />
        </div>
      </div>
      <FocusedPanel channel={focusedChannel} program={focusedProgram} nowMs={nowMs} />
    </div>
  )
}
