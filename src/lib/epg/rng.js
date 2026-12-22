// Deterministic PRNG + global schedule seed. Every client builds
// the identical day schedule from the same seed.

// Deterministic PRNG so every client builds the identical day schedule.
function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function makeRng(seedStr) {
  let state = hashString(seedStr) || 1
  return () => {
    // mulberry32
    state = (state + 0x6D2B79F5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function seededShuffle(arr, seedStr) {
  const next = makeRng(seedStr)
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Schedule seed (config "seed"): salts every deterministic RNG below.
// Empty = original behaviour. Any change reshuffles every channel.
let scheduleSeed = ''

export function setScheduleSeed(value) { scheduleSeed = String(value ?? '') }
export function getScheduleSeed() { return scheduleSeed }
export const seedSalt = () => (scheduleSeed ? `${scheduleSeed}|` : '')
export const seedOffset = (scope = '') => (scheduleSeed ? hashString(`${scheduleSeed}|${scope}`) : 0)
