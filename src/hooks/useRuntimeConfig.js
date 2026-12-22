import { useState, useEffect, useRef } from 'react'
import { CHANNELS, CONFIGURED_CHANNELS, configureChannels } from '../lib/epg/channels.js'
import { configureProgramming } from '../lib/epg/programming.js'
import { configureGuide } from '../lib/epg/guide.js'
import { configureJellyfin } from '../lib/jellyfin.js'
import { configureWhiteNoise } from '../lib/whiteNoise.js'
import {
  readConfigOverride, writeConfigOverride, clearConfigOverride, pickImportableKeys,
} from '../lib/configOverride.js'

function applyRuntimeConfig(cfg) {
  configureChannels(cfg.channels, cfg.generalMovieGenres)
  configureProgramming(cfg)
  configureGuide(cfg)
  configureJellyfin(cfg)
  configureWhiteNoise(cfg)
  if (cfg.theme?.background) document.documentElement.style.setProperty('--bg', cfg.theme.background)
  if (cfg.theme?.accent) document.documentElement.style.setProperty('--accent', cfg.theme.accent)
}

// Runtime config lifecycle: fetch config.json once (mounted file/env
// generated/baked), merge the browser-local Settings override over it,
// and expose apply/reset/export/import. Changes re-apply every
// configure* module and notify the host via callbacks:
//   onApplied - clamp channel indexes to the (new) lineup length
//   onRefetch - rebuild EPG pools in the host
//   onClose   - close the settings page after a channels save/reset
export function useRuntimeConfig({ setServerUrl, setStatus, setError, onApplied, onRefetch, onClose }) {
  const [configReady, setConfigReady] = useState(false)
  const [baseConfig, setBaseConfig] = useState(null)
  const [effectiveConfig, setEffectiveConfig] = useState(null)
  const [cfgSeed, setCfgSeed] = useState('')
  const [cfgWatershed, setCfgWatershed] = useState(21)
  const callbacksRef = useRef({})
  useEffect(() => {
    callbacksRef.current = { onApplied, onRefetch, onClose }
  })

  function applyEffective(effective) {
    applyRuntimeConfig(effective)
    setEffectiveConfig(effective)
    setCfgSeed(effective.seed ?? '')
    setCfgWatershed(effective.watershedHour ?? 21)
    callbacksRef.current.onApplied?.()
  }

  // Fetched before anything renders for real, so a mounted
  // config.json (Docker volume) applies without a rebuild.
  useEffect(() => {
    let cancelled = false
    fetch('config.json', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : {}))
      .catch(() => ({}))
      .then((fetchedCfg) => {
        if (cancelled) return
        setBaseConfig(fetchedCfg)
        // In-app Settings overrides (localStorage) win over config.json.
        const effective = { ...fetchedCfg, ...readConfigOverride() }
        // A previously connected server (localStorage) beats the config default.
        let storedServer = null
        try { storedServer = localStorage.getItem('jellyfin_channels_server_url') } catch { /* private mode */ }
        if (effective.serverUrl && !storedServer) setServerUrl(effective.serverUrl)
        applyEffective(effective)
        setConfigReady(true)
      })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Persist editor changes as a localStorage override over config.json,
  // re-apply runtime config, and rebuild pools from the library.
  function applyConfigOverride(partial, { close = true } = {}) {
    const next = { ...readConfigOverride(), ...partial }
    writeConfigOverride(next)
    const effective = { ...(baseConfig || {}), ...next }
    applyEffective(effective)
    if ('serverUrl' in partial) setServerUrl(partial.serverUrl || '')
    if (close) callbacksRef.current.onClose?.()
    setStatus('Saved in this browser - rebuilding EPG…')
    callbacksRef.current.onRefetch?.()
  }

  function handleResetConfig() {
    clearConfigOverride()
    applyEffective(baseConfig || {})
    callbacksRef.current.onClose?.()
    setStatus('Reset to config.json - rebuilding EPG…')
    callbacksRef.current.onRefetch?.()
  }

  function handleExportConfig() {
    const effective = {
      ...(effectiveConfig || baseConfig || {}),
      ...readConfigOverride(),
      channels: JSON.parse(JSON.stringify(CONFIGURED_CHANNELS.length ? CONFIGURED_CHANNELS : CHANNELS)),
      seed: cfgSeed,
      watershedHour: cfgWatershed,
    }
    const blob = new Blob([JSON.stringify(effective, null, 2) + '\n'], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'config.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleImportConfig(file) {
    try {
      const parsed = JSON.parse(await file.text())
      const picked = pickImportableKeys(parsed)
      if (!Object.keys(picked).length) throw new Error('No recognisable config keys in file')
      applyConfigOverride(picked)
    } catch (err) {
      setError(`Import failed: ${err.message}`)
    }
  }

  return {
    configReady, effectiveConfig, cfgSeed, cfgWatershed,
    applyConfigOverride, handleResetConfig, handleExportConfig, handleImportConfig,
  }
}
