// Optional white-noise hiss to accompany the tuning static.
// Generated with WebAudio (no asset), singleton context reused
// across tunes. Browsers require a user gesture to start audio:
// startWhiteNoise() resumes on every tune, so the first
// interaction (Enter/click) unlocks it; until then it stays silent.
//
// Config (config.json "tuningNoise", Settings page overrides):
//   enabled — default FALSE (hiss is opt-in; the visual static
//             shown while tuning is unaffected)
//   volume  — gain 0..0.5, default 0.035
let ctx = null
let gain = null
let started = false
let noiseEnabled = false
let noiseVolume = 0.035

export function configureWhiteNoise(cfg = {}) {
  const t = cfg?.tuningNoise
  if (!t || typeof t !== 'object') return
  if (typeof t.enabled === 'boolean') noiseEnabled = t.enabled
  if (Number.isFinite(t.volume)) noiseVolume = Math.min(0.5, Math.max(0, t.volume))
  // Apply live if a tune is in progress right now.
  if (ctx && gain && started) {
    if (!noiseEnabled) stopWhiteNoise()
    else {
      const now = ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(gain.gain.value, now)
      gain.gain.linearRampToValueAtTime(noiseVolume, now + 0.15)
    }
  }
}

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
  if (!noiseEnabled) return
  const ac = ensureContext()
  if (!ac || !started) return
  ac.resume().catch(() => {})
  const t = ac.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(gain.gain.value, t)
  gain.gain.linearRampToValueAtTime(noiseVolume, t + 0.15)
}

export function stopWhiteNoise() {
  if (!ctx || !gain) return
  const t = ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(gain.gain.value, t)
  gain.gain.linearRampToValueAtTime(0, t + 0.12)
}
