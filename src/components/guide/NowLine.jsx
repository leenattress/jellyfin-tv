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
