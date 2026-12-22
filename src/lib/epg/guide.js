// Guide geometry (window/slot/step sizes), runtime-configurable
// via config.json. The schedule seed itself lives in rng.js.
import { setScheduleSeed } from './rng.js'

// Guide geometry (group C), runtime-configurable via config.json.
// windowStart anchors to the current slot boundary plus the offset.
export let WINDOW_MS = 4 * 3600 * 1000
export let SLOT_MS = 30 * 60 * 1000
export let WINDOW_START_OFFSET_MS = -30 * 60000
export let GUIDE_STEP_MS = 3600000
export let GUIDE_JUMP_MS = 3 * 3600000

export function configureGuide(cfg = {}) {
  if (cfg.seed !== undefined && cfg.seed !== null) setScheduleSeed(cfg.seed)
  if (cfg.windowHours > 0) WINDOW_MS = cfg.windowHours * 3600000
  if (cfg.slotMinutes > 0) SLOT_MS = cfg.slotMinutes * 60000
  if (Number.isFinite(cfg.windowStartOffsetMinutes)) WINDOW_START_OFFSET_MS = cfg.windowStartOffsetMinutes * 60000
  if (cfg.guideStepHours > 0) GUIDE_STEP_MS = cfg.guideStepHours * 3600000
  if (cfg.guideJumpHours > 0) GUIDE_JUMP_MS = cfg.guideJumpHours * 3600000
}
