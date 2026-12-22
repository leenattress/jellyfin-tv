import { fmtTime } from '../../lib/format.js'
import { WATERSHED_HOUR } from '../../lib/epg/programming.js'

// Header strip above the programme tracks: slot time labels positioned
// by the same percentage scale as the tiles, plus the watershed marker.
export default function TimeRuler({ slots, watershedMs, pct }) {
  return (
    <div className="guide-ruler">
      {slots.map(t => (
        <span key={t} className="guide-ruler-label" style={{ left: pct(t) }}>{fmtTime(t)}</span>
      ))}
      {watershedMs != null && (
        <span className="guide-ruler-watershed" style={{ left: pct(watershedMs) }}>
          ▾{String(WATERSHED_HOUR).padStart(2, '0')}:00 WATERSHED
        </span>
      )}
    </div>
  )
}
