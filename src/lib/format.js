// Small shared formatting helpers.

export function pad(n) { return String(n ?? 0).padStart(2, '0') }

export function fmtTime(ms) {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
