import { useState, useRef, useMemo, lazy, Suspense } from 'react'
import { CHANNELS, CONFIGURED_CHANNELS, channelDisplayName } from './lib/epg/channels.js'
import { WATERSHED_HOUR } from './lib/epg/programming.js'
import { WINDOW_MS, SLOT_MS, WINDOW_START_OFFSET_MS, GUIDE_STEP_MS, GUIDE_JUMP_MS } from './lib/epg/guide.js'
import { programsInWindow } from './lib/epg/schedule.js'
import { fmtTime } from './lib/format.js'
import { cleanBase, authenticate, fetchViews } from './lib/jellyfin.js'
import { themeStyleVars } from 'tenfoot'
import { useNowMs } from './hooks/useNowMs.js'
import { useSlots } from './hooks/useSlots.js'
import { useStreamPrefs } from './hooks/useStreamPrefs.js'
import { useChannelSelection } from './hooks/useChannelSelection.js'
import { useRuntimeConfig } from './hooks/useRuntimeConfig.js'
import { useEpgData } from './hooks/useEpgData.js'
import { useChannelPlayer } from './hooks/useChannelPlayer.js'
import { useChannelKeys } from './hooks/useChannelKeys.js'
import LoginForm from './components/LoginForm.jsx'
import ChannelInfo from './components/ChannelInfo.jsx'
import PreviewPlayer from './components/PreviewPlayer.jsx'
import SlotForm from './components/SlotForm.jsx'
import GuideGrid from './components/guide/GuideGrid.jsx'

// On-demand panels (bundle-dynamic-imports): only fetched when opened.
const SettingsPage = lazy(() => import('./components/SettingsPage.jsx'))
const MoreInfo = lazy(() => import('./components/MoreInfo.jsx'))

// TenFoot design-system theme vars on the shell (tokens only for now;
// components migrate incrementally - see MANIFESTO.md).
const tfThemeStyle = themeStyleVars()

// Composition root: session state (login identity) and UI toggles live
// here; config lifecycle (useRuntimeConfig), library data (useEpgData),
// playback (useChannelPlayer), and guide selection
// (useChannelSelection) each live in their own hook.
export default function App() {
  const [serverUrl, setServerUrl] = useState(() => {
    try { return localStorage.getItem('jellyfin_channels_server_url') || '' } catch { return '' }
  })
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [showInfo, setShowInfo] = useState(false)
  const [showSlots, setShowSlots] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [windowShiftMs, setWindowShiftMs] = useState(0)
  const playerWrapRef = useRef(null)

  const { selectedChannel, setSelectedChannel, lastChannel, setLastChannel, clampChannelIndex } = useChannelSelection()
  const epg = useEpgData({ setStatus, setError })
  const { pools, allEpisodes, seriesNames, movieGenres, seriesGenres, viewsList, fetchProgress } = epg
  const [slots, setSlots] = useSlots()
  const [streamPrefs, updateStreamPrefs] = useStreamPrefs()
  const nowMs = useNowMs(!!user)

  const {
    configReady, effectiveConfig,
    applyConfigOverride, handleResetConfig, handleExportConfig, handleImportConfig,
  } = useRuntimeConfig({
    setServerUrl, setStatus, setError,
    onApplied: () => clampChannelIndex(CHANNELS.length),
    onRefetch: () => {
      if (user && token && viewsList.length) epg.loadEpg(cleanBase(serverUrl), username, token, viewsList)
    },
    onClose: () => setShowSettings(false),
  })

  // Slots may reference a series outside the channel's genre pool;
  // pull those episodes in so scheduleForDay can resolve the slot.
  function resolvePool(channelId) {
    const pool = pools?.[channelId] || []
    const names = new Set(slots.filter(a => a.channelId === channelId).map(a => a.seriesName))
    if (!names.size) return pool
    const ids = new Set(pool.map(p => p.id))
    return [...pool, ...allEpisodes.filter(e => names.has(e.seriesName) && !ids.has(e.id))]
  }

  const {
    nowPlaying, tuning, videoRef,
    playItem, playLive, stopPlayer, handleStreamChange, handlePlaying,
  } = useChannelPlayer({
    username, token, user, serverUrl, streamPrefs, updateStreamPrefs,
    nowMs, lastChannel, setLastChannel, pools, allEpisodes, slots, resolvePool,
    setStatus, setError,
  })

  useChannelKeys({
    enabled: !!user && !!pools,
    nowPlaying,
    selectedChannel,
    onPlayLive: playLive,
    onSelectChannel: setSelectedChannel,
  })

  function watchFullscreen() {
    const video = videoRef.current
    if (!video) return
    const unmute = () => {
      video.muted = false
      video.volume = 1
      video.play().catch(() => {})
    }
    unmute()
    try {
      playerWrapRef.current?.requestFullscreen?.()
        .then(unmute)
        .catch(() => {})
    } catch { /* not allowed */ }
  }

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    const base = cleanBase(serverUrl)
    try {
      setStatus('Logging in…')
      const auth = await authenticate(base, username, password)
      try { localStorage.setItem('jellyfin_channels_server_url', base) } catch { /* private mode */ }
      setToken(auth.AccessToken)
      setUser(auth.User)
      setStatus('Fetching libraries…')
      const views = await fetchViews(base, username, auth.AccessToken, auth.User.Id)
      epg.setViewsList(views)
      setStatus(`Logged in as ${auth.User.Name}`)
      await epg.loadEpg(base, username, auth.AccessToken, views)
    } catch (err) {
      setError(err.message)
      setStatus('')
      setUser(null)
    }
  }

  function handleLogout() {
    stopPlayer()
    setUser(null)
    setToken('')
    setError('')
    setStatus('')
    setPassword('')
    epg.resetEpg()
    setWindowShiftMs(0)
    setShowSlots(false)
    setShowSettings(false)
  }

  function handleRefetch() {
    if (!user || !token || !viewsList.length) return
    epg.loadEpg(cleanBase(serverUrl), username, token, viewsList)
  }

  function handleProgramClick(program, channelIndex) {
    setSelectedChannel(channelIndex)
    const isLiveNow = nowMs >= program.startMs && nowMs < program.endMs
    const offsetSec = isLiveNow ? (nowMs - program.startMs) / 1000 : 0
    if (isLiveNow) setLastChannel(channelIndex)
    playItem(program.item, offsetSec, channelIndex, program, isLiveNow)
  }

  function channelPrograms(channelIndex, fromMs, toMs) {
    const ch = CHANNELS[channelIndex]
    if (!ch) return []
    return programsInWindow(ch.id, resolvePool(ch.id), fromMs, toMs, slots)
  }

  // Stable object identity across the 1s clock tick (only recomputed
  // when pools change), so SettingsPage props don't churn every render.
  const poolSizes = useMemo(
    () => (pools ? Object.fromEntries(Object.entries(pools).map(([id, pool]) => [id, pool.length])) : null),
    [pools],
  )

  const highlightedLive = channelPrograms(selectedChannel, nowMs - 3600000, nowMs + 3600000)
    .find(p => nowMs >= p.startMs && nowMs < p.endMs) || null
  const playingChannelIndex = nowPlaying?.channelIndex ?? lastChannel
  const playingChannel = CHANNELS[playingChannelIndex]
  const playingNext = channelPrograms(playingChannelIndex, nowMs, nowMs + 7200000)
    .find(p => p.startMs > nowMs) || null
  const nowTitle = nowPlaying
    ? (nowPlaying.item.Type === 'Episode' ? (nowPlaying.item.SeriesName || nowPlaying.item.Name) : nowPlaying.item.Name)
    : ''
  const nextTitle = playingNext
    ? (playingNext.item.type === 'Episode' ? (playingNext.item.seriesName || playingNext.item.name) : playingNext.item.name)
    : ''
  const nextInfo = playingNext ? `${fmtTime(playingNext.startMs)} ${nextTitle}` : ''

  const windowStart = Math.floor(nowMs / SLOT_MS) * SLOT_MS + WINDOW_START_OFFSET_MS + windowShiftMs
  const windowEnd = windowStart + WINDOW_MS

  if (!configReady) {
    return (
      <main className="app-shell" style={tfThemeStyle}>
        <div className="loading-screen">Loading…</div>
      </main>
    )
  }

  if (!CHANNELS.length) {
    return (
      <main className="app-shell" style={tfThemeStyle}>
        <div className="loading-screen">No channels configured - check config.json</div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="app-shell" style={tfThemeStyle}>
        <section className="login-screen">
          <div className="login-card">
            <h1>Jellyfin Channels</h1>
            <LoginForm
              serverUrl={serverUrl}
              onServerUrlChange={setServerUrl}
              username={username}
              onUsernameChange={setUsername}
              password={password}
              onPasswordChange={setPassword}
              onSubmit={handleLogin}
            />
            <div className="login-status">{status}</div>
            {error && <div className="login-error">{error}</div>}
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="app-shell" style={tfThemeStyle}>
      {pools && (
        <div className="sub-header">
          <ChannelInfo
            highlightedChannel={CHANNELS[selectedChannel]}
            highlightedLive={highlightedLive}
            nowMs={nowMs}
          />
          <PreviewPlayer
            nowPlaying={nowPlaying}
            videoRef={videoRef}
            playerWrapRef={playerWrapRef}
            onWatch={watchFullscreen}
            onMoreInfo={() => setShowInfo(true)}
            tuning={tuning}
            channelNum={playingChannel?.num}
            channelName={playingChannel ? channelDisplayName(playingChannel, nowMs) : ''}
            nowTitle={nowTitle}
            nextInfo={nextInfo}
            nowMs={nowMs}
            onStreamChange={handleStreamChange}
            onPlaying={handlePlaying}
          />
        </div>
      )}

      <section className="app-main">
        {!pools ? (
          <div className="loading-screen">
            <div>{status || error || 'Loading EPG…'}</div>
            {fetchProgress != null && (
              <div className="loading-bar">
                <div className="loading-bar-fill" style={{ width: `${Math.round(fetchProgress * 100)}%` }} />
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="epg-column">
              {showSettings && (
                <Suspense fallback={<div className="loading-screen">Loading settings…</div>}>
                <SettingsPage
                  channels={CONFIGURED_CHANNELS.length ? CONFIGURED_CHANNELS : CHANNELS}
                  movieGenres={movieGenres}
                  seriesGenres={seriesGenres}
                  effectiveConfig={effectiveConfig}
                  serverUrl={serverUrl}
                  poolSizes={poolSizes}
                  streamPrefs={streamPrefs}
                  onSaveStreamPrefs={p => { updateStreamPrefs(p); setStatus('Audio/subtitle defaults saved in this browser') }}
                  onSaveChannels={applyConfigOverride}
                  onSaveSettings={partial => applyConfigOverride(partial, { close: false })}
                  onReset={handleResetConfig}
                  onExport={handleExportConfig}
                  onImportFile={handleImportConfig}
                  onClose={() => setShowSettings(false)}
                />
                </Suspense>
              )}
              {showSlots && (
                <SlotForm
                  seriesNames={seriesNames}
                  slots={slots}
                  onAdd={a => setSlots(prev => [...prev, a])}
                  onRemove={index => setSlots(prev => prev.filter((_, n) => n !== index))}
                />
              )}
              <GuideGrid
                slots={slots}
                nowMs={nowMs}
                windowStart={windowStart}
                windowEnd={windowEnd}
                selectedChannel={selectedChannel}
                playingChannel={playingChannelIndex}
                resolvePool={resolvePool}
                onProgramClick={handleProgramClick}
                onSelectChannel={setSelectedChannel}
                onShiftWindow={(deltaMs) => setWindowShiftMs(s => s + deltaMs)}
                highlightedChannel={CHANNELS[selectedChannel]}
                highlightedProgram={highlightedLive}
              />
            </div>
          </>
        )}
      </section>

      <footer className="app-footer">
        <button type="button" onClick={() => setWindowShiftMs(s => s - GUIDE_STEP_MS)}>◀ {GUIDE_STEP_MS / 3600000}h</button>
        <button type="button" onClick={() => setWindowShiftMs(s => s + GUIDE_STEP_MS)}>+{GUIDE_STEP_MS / 3600000}h ▶</button>
        <button type="button" onClick={() => setWindowShiftMs(s => s + GUIDE_JUMP_MS)}>+{GUIDE_JUMP_MS / 3600000}h ▶▶</button>
        <button type="button" onClick={() => setWindowShiftMs(0)}>Now</button>
        <span className="footer-range">
          {fmtTime(windowStart)}–{fmtTime(windowEnd)}
          {windowShiftMs !== 0 ? ` (${windowShiftMs > 0 ? '+' : ''}${windowShiftMs / 3600000}h)` : ''}
        </span>
        <button type="button" onClick={() => setShowSlots(v => !v)} aria-expanded={showSlots}>
          {showSlots ? 'Hide slots' : 'Slots'}
        </button>
        <button type="button" onClick={() => setShowSettings(v => !v)} aria-expanded={showSettings} disabled={!pools}>
          {showSettings ? 'Hide settings' : 'Settings…'}
        </button>
        <span className="footer-status" style={error ? { color: 'var(--danger)' } : undefined}>
          {error || status}
        </span>
        <span className="footer-hints">
          ↑↓ highlight · Enter tune preview · ←/→ guide · {new Date(nowMs).toLocaleTimeString()} · dashed {String(WATERSHED_HOUR).padStart(2, '0')}:00 watershed
        </span>
        <button type="button" onClick={handleRefetch} disabled={!pools}>Refetch</button>
        <button type="button" className="logout-link" onClick={handleLogout}>Logout</button>
      </footer>

      {showInfo && nowPlaying && (
        <Suspense fallback={null}>
          <MoreInfo
            item={nowPlaying.item}
            base={cleanBase(serverUrl)}
            username={username}
            token={token}
            userId={user.Id}
            onClose={() => setShowInfo(false)}
          />
        </Suspense>
      )}
    </main>
  )
}
