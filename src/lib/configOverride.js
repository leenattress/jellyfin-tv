// Browser-local config overrides: Settings-page saves merge over the
// fetched config.json at load ({ ...fetched, ...override }, shallow by
// top-level key). Pure storage/picking helpers; useRuntimeConfig owns
// when they are applied.
export const CONFIG_OVERRIDE_KEY = 'jellyfin_channels_config_override'

export const IMPORTABLE_CONFIG_KEYS = [
  'channels', 'generalMovieGenres', 'seed', 'watershedHour', 'serverUrl',
  'theme', 'tuningNoise', 'playback', 'fetchLimits', 'clientName', 'version',
  'deviceIdPrefix', 'ratingLevels', 'watershedSafeMaxLevel', 'unratedLevel',
  'fallbackMovieSec', 'fallbackEpisodeSec', 'minRealRuntimeSec',
  'windowHours', 'slotMinutes', 'windowStartOffsetMinutes',
  'guideStepHours', 'guideJumpHours',
]

export function readConfigOverride() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CONFIG_OVERRIDE_KEY) || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch { return {} }
}

export function writeConfigOverride(override) {
  try { localStorage.setItem(CONFIG_OVERRIDE_KEY, JSON.stringify(override)) } catch { /* private mode */ }
}

export function clearConfigOverride() {
  try { localStorage.removeItem(CONFIG_OVERRIDE_KEY) } catch { /* private mode */ }
}

export function pickImportableKeys(parsed) {
  const picked = {}
  for (const key of IMPORTABLE_CONFIG_KEYS) {
    if (parsed && key in parsed) picked[key] = parsed[key]
  }
  return picked
}
