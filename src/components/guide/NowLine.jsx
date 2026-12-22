// Full-height overlay markers spanning the row area, positioned by
// fraction of the visible window (0..1 across the programme track,
// i.e. after the rail column): a solid now line with a small caret,
// and the dashed watershed line when it falls inside the window.

export function NowLine({ frac }) {
  if (frac == null || frac < 0 || frac > 1) return null
  return (
    <div
      className="guide-now-line"
      style={{ left: `calc(var(--guide-rail) + (100% - var(--guide-rail)) * ${frac})` }}
      aria-hidden="true"
    />
  )
}

// Solid screen behind everything already aired (left of the now
// line, right of the rail). Clicks pass through to the tiles beneath.
export function PastScreen({ frac, hidden }) {
  if (hidden || frac == null || frac <= 0) return null
  return (
    <div
      className="guide-past-screen"
      style={{
        left: 'var(--guide-rail)',
        width: `calc((100% - var(--guide-rail)) * ${Math.min(1, frac)})`,
      }}
      aria-hidden="true"
    />
  )
}

export function WatershedLine({ frac }) {
  if (frac == null || frac < 0 || frac > 1) return null
  return (
    <div
      className="guide-watershed-line"
      style={{ left: `calc(var(--guide-rail) + (100% - var(--guide-rail)) * ${frac})` }}
      aria-hidden="true"
    />
  )
}
