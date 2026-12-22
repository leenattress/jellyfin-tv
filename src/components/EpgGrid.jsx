import { useEffect, useRef, useMemo } from 'react'
import { CHANNELS, channelDisplayName } from '../lib/epg/channels.js'
import { programsInWindow } from '../lib/epg/schedule.js'
import { WATERSHED_HOUR } from '../lib/epg/programming.js'
import { SLOT_MS, WINDOW_MS } from '../lib/epg/guide.js'
import { fmtTime } from '../lib/format.js'
import ProgramCell from './ProgramCell.jsx'
const LABEL_WIDTH = 'clamp(6.5rem, 17vw, 13rem)'
const HEADER_FONT = 'clamp(11px, 1.7vmin, 18px)'

function ChannelRow({ channel, channelIndex, isSelected, isPlaying, programs, windowStart, windowEnd, watershedMs, nowMs, pct, onProgramClick, onSelectChannel }) {
  const displayName = channelDisplayName(channel, nowMs)
  return (
    <div
      data-channel-index={channelIndex}
      className={[isSelected && 'channel-row-selected', isPlaying && 'channel-row-playing'].filter(Boolean).join(' ') || undefined}
      style={{ display: 'flex', flex: 'none', height: 'clamp(3.5rem, 10vh, 5.5rem)', borderTop: '1px solid var(--border)' }}
    >
      <div
        onClick={() => onSelectChannel(channelIndex)}
        title={`Select ${displayName}`}
        style={{ width: LABEL_WIDTH, flex: 'none', overflow: 'hidden', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5em', padding: '4px 6px 4px 2px' }}
      >
        <span className="channel-num">{channel.num}</span>
        <span className="channel-name">{displayName}</span>
      </div>
      <div style={{ position: 'relative', flex: 1, minWidth: 0, overflow: 'hidden' }}>
        {programs.map((p, i) => (
          <ProgramCell
            key={`${p.item.id}|${p.startMs}|${i}`}
            program={p}
            windowStart={windowStart}
            windowEnd={windowEnd}
            nowMs={nowMs}
            pct={pct}
            onClick={(program) => onProgramClick(program, channelIndex)}
          />
        ))}
        {watershedMs != null && (
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: pct(watershedMs), width: 0, borderLeft: '2px dashed var(--muted)', pointerEvents: 'none' }} />
        )}
        {nowMs >= windowStart && nowMs <= windowEnd && (
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: pct(nowMs), width: 8, background: 'rgba(220, 38, 38, 0.45)', pointerEvents: 'none' }} />
        )}
      </div>
    </div>
  )
}

export default function EpgGrid({ slots, nowMs, windowStart, windowEnd, selectedChannel, playingChannel, resolvePool, onProgramClick, onSelectChannel }) {
  const rowsRef = useRef(null)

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

  return (
    <div className="epg-fill">
      <div style={{ display: 'flex', flex: 'none', alignItems: 'center' }}>
        <div style={{ width: LABEL_WIDTH, flex: 'none', fontSize: HEADER_FONT }}>Channel</div>
        <div style={{ position: 'relative', flex: 1, minWidth: 0, height: '1.4em', fontSize: HEADER_FONT }}>
          {guideSlots.map(t => (
            <span key={t} style={{ position: 'absolute', left: pct(t), whiteSpace: 'nowrap' }}>{fmtTime(t)}</span>
          ))}
          {watershedMs != null && (
            <span className="watershed-label" style={{ position: 'absolute', left: pct(watershedMs), fontWeight: 600, color: 'var(--muted)', whiteSpace: 'nowrap' }}>▾{String(WATERSHED_HOUR).padStart(2, '0')}:00 WATERSHED</span>
          )}
        </div>
      </div>
      <div ref={rowsRef} className="epg-rows" style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        {CHANNELS.map((ch, i) => (
          <ChannelRow
            key={ch.id}
            channel={ch}
            channelIndex={i}
            isSelected={i === selectedChannel}
            isPlaying={i === playingChannel}
            programs={programsInWindow(ch.id, resolvePool(ch.id), windowStart, windowEnd, slots)}
            windowStart={windowStart}
            windowEnd={windowEnd}
            watershedMs={watershedMs}
            nowMs={nowMs}
            pct={pct}
            onProgramClick={onProgramClick}
            onSelectChannel={onSelectChannel}
          />
        ))}
      </div>
    </div>
  )
}
