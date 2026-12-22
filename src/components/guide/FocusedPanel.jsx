import { fmtTime, fmtRemaining } from '../../lib/format.js'

// Details strip for the focused programme: the hovered/focused tile if
// any, otherwise the highlighted channel's live programme. Mirrors the
// channel-info banner's hierarchy (identity left, time block right)
// but follows tile focus, including future programmes.
export default function FocusedPanel({ channel, program, nowMs }) {
  if (!channel) return null
  const item = program?.item
  const isEpisode = item?.type === 'Episode'
  const title = item ? (isEpisode ? (item.seriesName || item.name) : item.name) : null
  const code = isEpisode && item.raw?.ParentIndexNumber != null && item.raw?.IndexNumber != null
    ? `S${String(item.raw.ParentIndexNumber).padStart(2, '0')}E${String(item.raw.IndexNumber).padStart(2, '0')}`
    : null
  const detailBits = item
    ? [
        `${fmtTime(program.startMs)}–${fmtTime(program.endMs)}`,
        isEpisode ? code : item.year,
        isEpisode
          ? (item.name !== title ? item.name : null)
          : item.rating,
        item.genres?.length ? item.genres.join(' · ') : null,
        program.slot ? 'Daily slot' : program.film ? 'Nightly film' : null,
      ].filter(Boolean)
    : []
  const isLive = program && nowMs >= program.startMs && nowMs < program.endMs

  return (
    <div className="focused-panel" aria-live="polite">
      <div className="focused-panel-main">
        <div className="focused-panel-channel">CH {channel.num} · {channel.name}</div>
        {program ? (
          <>
            <div className="focused-panel-title" title={item.label}>{title}</div>
            <div className="focused-panel-meta">{detailBits.join(' · ')}</div>
          </>
        ) : (
          <div className="focused-panel-title focused-panel-empty">Nothing live right now</div>
        )}
      </div>
      {program && (
        <div className="focused-panel-time">
          <div className="focused-panel-time-label">{isLive ? 'Ends' : 'Starts'}</div>
          <div className="focused-panel-time-value">{fmtTime(isLive ? program.endMs : program.startMs)}</div>
          {isLive && <div className="focused-panel-time-sub">{fmtRemaining(program.endMs - nowMs)}</div>}
        </div>
      )}
    </div>
  )
}
