// Small shared formatting helpers.

export function pad(n) { return String(n ?? 0).padStart(2, '0') }

export function fmtTime(ms) {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function fmtRemaining(ms) {
  const mins = Math.max(0, Math.ceil(ms / 60000))
  if (mins < 60) return `${mins} min left`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h}h ${m}m left` : `${h}h left`
}
