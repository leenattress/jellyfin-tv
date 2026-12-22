import { fmtTime } from '../lib/format.js'

function MovieIcon() {
  return (
    <svg className="program-icon" viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4" />
    </svg>
  )
}

function ShowIcon() {
  return (
    <svg className="program-icon" viewBox="0 0 24 24" width="1.05em" height="1.05em" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="8" width="18" height="12" rx="2" />
      <path d="M8.5 3.5L12 8l3.5-4.5" />
    </svg>
  )
}

// Two-line card: title line (icon + series/movie name), meta line
// (time range + episode code/title or year). Keeps long episode
// labels from eating the time info.
export default function ProgramCell({ program, windowStart, windowEnd, nowMs, pct, onClick }) {
  const isLive = nowMs >= program.startMs && nowMs < program.endMs
  const isPast = program.endMs <= nowMs
  const left = pct(Math.max(program.startMs, windowStart))
  const item = program.item
  const isEpisode = item.type === 'Episode'
  const title = isEpisode ? (item.seriesName || item.name) : item.name
  const timeRange = `${fmtTime(program.startMs)}–${fmtTime(program.endMs)}`
  let meta
  if (isEpisode) {
    const code = item.raw?.ParentIndexNumber != null && item.raw?.IndexNumber != null
      ? `S${String(item.raw.ParentIndexNumber).padStart(2, '0')}E${String(item.raw.IndexNumber).padStart(2, '0')}`
      : null
    meta = [timeRange, code, item.name !== title ? item.name : null].filter(Boolean).join(' · ')
  } else {
    meta = [timeRange, item.year, item.rating].filter(Boolean).join(' · ')
  }
  return (
    <button
      type="button"
      title={`${fmtTime(program.startMs)}–${fmtTime(program.endMs)} ${item.label}`}
      onClick={() => onClick(program)}
      style={{
        position: 'absolute', top: 3, bottom: 3, overflow: 'hidden', textAlign: 'left',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        fontSize: 'clamp(12px, 2vmin, 20px)', lineHeight: 1.25,
        left,
        width: `calc(${pct(Math.min(program.endMs, windowEnd))} - ${left})`,
        minWidth: 30, opacity: isPast ? 0.5 : 1,
        fontWeight: isLive ? 600 : 400,
        outline: isLive ? '2px solid var(--text)' : '1px solid var(--border)',
        background: isLive ? 'var(--cell-live)' : 'var(--cell)',
        color: isLive ? '#111' : 'var(--text)',
        cursor: 'pointer', padding: '2px 6px',
      }}
    >
      <span className="program-title">
        {isEpisode ? <ShowIcon /> : <MovieIcon />}
        <span className="program-title-text">{title}</span>
      </span>
      <span className="program-meta">{meta}</span>
    </button>
  )
}
