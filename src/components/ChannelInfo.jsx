import { fmtTime } from '../lib/format.js'

function fmtRemaining(ms) {
  const mins = Math.max(0, Math.ceil(ms / 60000))
  if (mins < 60) return `${mins} min left`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h}h ${m}m left` : `${h}h left`
}

// Now/next banner pattern: identity group (channel, programme,
// episode) on the left, a single time block (ends + remaining) on
// the right. One focal hierarchy, nothing competing with the title.
export default function ChannelInfo({ highlightedChannel, highlightedLive, nowMs }) {
  const item = highlightedLive?.item
  const isEpisode = item?.type === 'Episode'
  const title = isEpisode ? (item.seriesName || item.name) : item?.name
  const code = isEpisode && item.raw?.ParentIndexNumber != null && item.raw?.IndexNumber != null
    ? `S${String(item.raw.ParentIndexNumber).padStart(2, '0')}E${String(item.raw.IndexNumber).padStart(2, '0')}`
    : null
  const subtitle = isEpisode
    ? [code, item.name !== title ? item.name : null].filter(Boolean).join(' · ')
    : null

  return (
    <aside className="side-info">
      <section className="info-card">
        <div className="info-identity">
          <div className="info-channel">CH {highlightedChannel.num} · {highlightedChannel.name}</div>
          {highlightedLive ? (
            <>
              <div className="info-title" title={item.label}>{title}</div>
              {subtitle && <div className="info-subtitle" title={item.label}>{subtitle}</div>}
            </>
          ) : (
            <div className="info-title info-empty-text">Nothing live right now</div>
          )}
        </div>
        {highlightedLive && (
          <div className="info-timeblock">
            <div className="info-ends-label">Ends</div>
            <div className="info-ends-time">{fmtTime(highlightedLive.endMs)}</div>
            <div className="info-ends-left">{fmtRemaining(highlightedLive.endMs - nowMs)}</div>
          </div>
        )}
      </section>
    </aside>
  )
}
