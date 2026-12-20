// Quiet white-noise loop to accompany the tuning static.
// Generated with WebAudio (no asset), singleton context reused
// across tunes. Browsers require a user gesture to start audio:
// startWhiteNoise() resumes on every tune, so the first
// interaction (Enter/click) unlocks it; until then it stays silent.
let ctx = null
let gain = null
let started = false

const NOISE_GAIN = 0.035

function ensureContext() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  const seconds = 2
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  gain = ctx.createGain()
  gain.gain.value = 0
  source.connect(gain).connect(ctx.destination)
  source.start()
  started = true
  return ctx
}

export function startWhiteNoise() {
  const ac = ensureContext()
  if (!ac || !started) return
  ac.resume().catch(() => {})
  const t = ac.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(gain.gain.value, t)
  gain.gain.linearRampToValueAtTime(NOISE_GAIN, t + 0.15)
}

export function stopWhiteNoise() {
  if (!ctx || !gain) return
  const t = ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(gain.gain.value, t)
  gain.gain.linearRampToValueAtTime(0, t + 0.12)
}
