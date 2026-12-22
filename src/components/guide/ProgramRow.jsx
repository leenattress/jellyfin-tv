import { channelDisplayName } from '../../lib/epg/channels.js'
import ChannelRailCell from './ChannelRailCell.jsx'
import ProgramTile from './ProgramTile.jsx'

// Dead-air spans wider than a minute get a hatched placeholder tile
// so gaps read as intentional breaks, not rendering mistakes.
function gapSpans(programs, windowStart, windowEnd) {
  const gaps = []
  let cursor = windowStart
  for (const p of programs) {
    const s = Math.max(p.startMs, windowStart)
    const e = Math.min(p.endMs, windowEnd)
    if (s > cursor + 60000) gaps.push([cursor, s])
    cursor = Math.max(cursor, e)
  }
  if (windowEnd > cursor + 60000) gaps.push([cursor, windowEnd])
  return gaps
}

export default function ProgramRow({ channel, channelIndex, isSelected, isPlaying, isRailFocused, focusedStart, programs, windowStart, windowEnd, nowMs, pct, onTileClick, onRailClick, onHoverProgram, onFocusProgram }) {
  const displayName = channelDisplayName(channel, nowMs)
  const gaps = gapSpans(programs, windowStart, windowEnd)
  return (
    <div
      data-channel-index={channelIndex}
      className={['guide-row', isSelected && 'guide-row-selected', isPlaying && 'guide-row-playing'].filter(Boolean).join(' ')}
    >
      <ChannelRailCell
        channel={channel}
        displayName={displayName}
        channelIndex={channelIndex}
        isRailFocused={isRailFocused}
        onSelectChannel={onRailClick}
      />
      <div className="guide-track">
        {programs.length === 0 && (
          <div className="guide-nodata" aria-hidden="true"><span>No data</span></div>
        )}
        {gaps.map(([s, e]) => (
          <div
            key={`gap-${s}`}
            className="guide-gap"
            style={{ left: pct(s), width: `calc(${pct(e)} - ${pct(s)})` }}
            aria-hidden="true"
          >
            <span>off air</span>
          </div>
        ))}
        {programs.map((p, i) => (
          <ProgramTile
            key={`${p.item.id}|${p.startMs}|${i}`}
            program={p}
            windowStart={windowStart}
            windowEnd={windowEnd}
            nowMs={nowMs}
            pct={pct}
            isFocused={focusedStart != null && p.startMs === focusedStart}
            onSelect={() => onTileClick(p, channel)}
            onHover={() => onHoverProgram?.({ program: p, channel })}
            onFocusProgram={(program) => onFocusProgram?.(program, channel)}
            onLeave={() => onHoverProgram?.(null)}
          />
        ))}
      </div>
    </div>
  )
}
