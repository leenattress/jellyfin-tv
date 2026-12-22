import { fmtTime } from '../../lib/format.js'

function MovieIcon() {
  return (
    <svg className="guide-tile-icon" viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4" />
    </svg>
  )
}

function ShowIcon() {
  return (
    <svg className="guide-tile-icon" viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="8" width="18" height="12" rx="2" />
      <path d="M8.5 3.5L12 8l3.5-4.5" />
    </svg>
  )
}

function episodeCode(item) {
  return item.raw?.ParentIndexNumber != null && item.raw?.IndexNumber != null
    ? `S${String(item.raw.ParentIndexNumber).padStart(2, '0')}E${String(item.raw.IndexNumber).padStart(2, '0')}`
    : null
}

// One programme tile, positioned by the shared pct() time scale.
// Past programmes dim, the live one inverts, pinned slots/films carry
// a small badge. Hover/focus reports the tile to the focused panel.
export default function ProgramTile({ program, windowStart, windowEnd, nowMs, pct, isFocused, onSelect, onHover, onLeave, onFocusProgram }) {
  const isLive = nowMs >= program.startMs && nowMs < program.endMs
  const left = pct(Math.max(program.startMs, windowStart))
  const width = `calc(${pct(Math.min(program.endMs, windowEnd))} - ${left})`
  const item = program.item
  const isEpisode = item.type === 'Episode'
  const title = isEpisode ? (item.seriesName || item.name) : item.name
  const timeRange = `${fmtTime(program.startMs)}–${fmtTime(program.endMs)}`
  const meta = isEpisode
    ? [timeRange, episodeCode(item), item.name !== title ? item.name : null].filter(Boolean).join(' · ')
    : [timeRange, item.year, item.rating].filter(Boolean).join(' · ')
  const badge = program.slot ? 'SLOT' : program.film ? 'FILM' : null

  return (
    <button
      type="button"
      className={['guide-tile', isLive && 'guide-tile-live', isFocused && 'guide-tile-focused'].filter(Boolean).join(' ')}
      title={`${timeRange} ${item.label}`}
      style={{ left, width }}
      onClick={() => onSelect(program)}
      onMouseEnter={() => onHover?.(program)}
      onMouseLeave={() => onLeave?.()}
      onFocus={() => (onFocusProgram || onHover)?.(program)}
      onBlur={() => onLeave?.()}
    >
      <span className="guide-tile-title">
        {isEpisode ? <ShowIcon /> : <MovieIcon />}
        <span className="guide-tile-title-text">{title}</span>
        {badge && <span className="guide-tile-badge">{badge}</span>}
      </span>
      <span className="guide-tile-meta">{meta}</span>
    </button>
  )
}
