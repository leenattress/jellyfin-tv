import { useState } from 'react'

// In-app channel lineup editor (post-login, Settings page Channels section).
// Edits a draft copy; Save hands { channels, seed, watershedHour } to App,
// which persists it as a localStorage override over config.json and
// refetches the EPG. Genre options come from the user's actual Jellyfin
// libraries, so names always match metadata exactly. Pool sizes (from
// the last EPG load) warn about empty pools before saving.
//
// Per-channel levers (all optional in config.json):
//   content        'movies' | 'episodes' (genre pools only; default both)
//   fromYear       with beforeYear: year range for films
//   excludeGenres  removed from every pool type
//   maxRatingLevel hard rating cap for filler (0..4, pinned exempt)
//   watershedHour  per-channel watershed override (default global)
//   includeSpecials false drops Season 0 episodes from filler queues
//   movieOrder     'shuffle' | 'oldest' | 'newest' | 'az'
//   salt           per-channel reshuffle string (blank = default)
//   enabled        false hides the channel from the guide
function poolTypeOf(ch) {
  if (ch.beforeYear || ch.fromYear) return 'beforeYear'
  if (ch.all) return 'all'
  if (ch.general) return 'general'
  return 'genres'
}

const OPTIONAL_KEYS = ['content', 'excludeGenres', 'maxRatingLevel', 'watershedHour', 'includeSpecials', 'movieOrder', 'salt', 'enabled']

function commonFields(ch) {
  const base = { id: ch.id, num: ch.num, name: ch.name }
  for (const key of OPTIONAL_KEYS) {
    if (ch[key] !== undefined) base[key] = ch[key]
  }
  if (ch.nightName) base.nightName = ch.nightName
  if (ch.filmAt) base.filmAt = ch.filmAt
  return base
}

function slugify(name, taken) {
  const base = String(name || 'channel').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'channel'
  let id = base
  let n = 2
  while (taken.has(id)) id = `${base}-${n++}`
  return id
}

const RATING_LABELS = [
  'Level 0 — all ages (U/G)',
  'Level 1 — PG',
  'Level 2 — 12 / PG-13',
  'Level 3 — 15 / R',
  'Level 4 — 18 / adult',
]

export default function ChannelEditor({ channels, movieGenres, seriesGenres, seed, watershedHour, poolSizes, onSave, onReset, onExport, onImportFile, onClose }) {
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(channels)))
  const [draftSeed, setDraftSeed] = useState(seed ?? '')
  const [draftWatershed, setDraftWatershed] = useState(watershedHour ?? 21)
  const allGenres = [...new Set([...movieGenres, ...seriesGenres])].sort()

  function patch(index, patchObj) {
    setDraft(prev => prev.map((ch, i) => (i === index ? { ...ch, ...patchObj } : ch)))
  }

  function setPoolType(index, type) {
    setDraft(prev => prev.map((ch, i) => {
      if (i !== index) return ch
      const base = commonFields(ch)
      if (type === 'genres') return { ...base, movieGenres: ch.movieGenres || [], seriesGenres: ch.seriesGenres || [] }
      // content only applies to genre pools; drop it on type switch so
      // it can't hide the general pool's movie-genre picker etc.
      delete base.content
      if (type === 'beforeYear') return { ...base, movieGenres: [], seriesGenres: [], beforeYear: ch.beforeYear || 2000, ...(ch.fromYear ? { fromYear: ch.fromYear } : {}) }
      if (type === 'all') return { ...base, movieGenres: [], seriesGenres: [], all: true }
      return { ...base, movieGenres: ch.movieGenres || [], seriesGenres: [], general: true }
    }))
  }

  function addChannel() {
    const taken = new Set(draft.map(ch => ch.id))
    const name = 'NEW CHANNEL'
    setDraft(prev => [...prev, {
      id: slugify(name, taken), num: prev.length + 1, name,
      movieGenres: [], seriesGenres: [],
    }])
  }

  function removeChannel(index) {
    setDraft(prev => prev.filter((_, i) => i !== index))
  }

  function handleSave() {
    const clean = draft
      .map((ch, i) => {
        const name = String(ch.name || '').trim()
        if (!name) return null
        const out = { ...ch, name, num: Number.isFinite(Number(ch.num)) && Number(ch.num) > 0 ? Number(ch.num) : i + 1 }
        if (out.filmAt === '') delete out.filmAt
        if (out.nightName === '') delete out.nightName
        if (out.beforeYear !== undefined) {
          out.beforeYear = Number(out.beforeYear)
          if (!out.beforeYear) delete out.beforeYear
        }
        if (out.fromYear !== undefined) {
          out.fromYear = Number(out.fromYear)
          if (!out.fromYear) delete out.fromYear
        }
        if (out.content === 'both' || out.content === '') delete out.content
        // Drop genre lists the content mode hides, so exports stay clean.
        if (!out.beforeYear && !out.fromYear && !out.all && !out.general) {
          if (out.content === 'movies') out.seriesGenres = []
          if (out.content === 'episodes') out.movieGenres = []
        }
        if (out.movieOrder === 'shuffle' || out.movieOrder === '') delete out.movieOrder
        if (out.enabled === undefined || out.enabled === true) delete out.enabled
        if (out.includeSpecials === undefined || out.includeSpecials === true) delete out.includeSpecials
        if (!out.excludeGenres?.length) delete out.excludeGenres
        if (out.salt !== undefined) {
          out.salt = String(out.salt).trim()
          if (!out.salt) delete out.salt
        }
        if (out.watershedHour !== undefined && out.watershedHour !== '') {
          const ws = parseInt(out.watershedHour, 10)
          if (Number.isInteger(ws)) out.watershedHour = Math.min(23, Math.max(0, ws))
          else delete out.watershedHour
        } else delete out.watershedHour
        if (out.maxRatingLevel !== undefined && out.maxRatingLevel !== '') {
          const lvl = parseInt(out.maxRatingLevel, 10)
          if (Number.isInteger(lvl)) out.maxRatingLevel = Math.min(4, Math.max(0, lvl))
          else delete out.maxRatingLevel
        } else delete out.maxRatingLevel
        return out
      })
      .filter(Boolean)
    if (!clean.length) return
    const watershed = Math.min(23, Math.max(0, parseInt(draftWatershed, 10) || 0))
    onSave({ channels: clean, seed: draftSeed, watershedHour: watershed })
  }

  function handleImport(e) {
    const file = e.target.files?.[0]
    if (file) onImportFile(file)
    e.target.value = ''
  }

  function genreSelect(index, field, options, value) {
    return (
      <select
        multiple
        size={Math.min(6, Math.max(2, options.length))}
        value={value || []}
        onChange={e => patch(index, { [field]: [...e.target.selectedOptions].map(o => o.value) })}
      >
        {options.map(g => <option key={g} value={g}>{g}</option>)}
      </select>
    )
  }

  return (
    <section className="channel-editor" aria-label="Channel lineup editor">
      <div className="channel-editor-head">
        <h2>Channel lineup</h2>
        <button type="button" onClick={onClose}>Close</button>
      </div>
      <p className="channel-editor-hint">
        Changes save in this browser and apply immediately; other devices keep using config.json.
        Export to keep a backup, or import a previously exported file. Pool sizes are from the last EPG load.
      </p>

      {draft.map((ch, i) => {
        const type = poolTypeOf(ch)
        const poolSize = poolSizes?.[ch.id]
        const content = ch.content || 'both'
        return (
          <fieldset className="channel-editor-card" key={ch.id}>
            <legend>
              <input
                aria-label="Channel name"
                value={ch.name}
                onChange={e => patch(i, { name: e.target.value })}
              />{' '}
              <input
                aria-label="Channel number"
                type="number" min="1" style={{ width: '4em' }}
                value={ch.num ?? ''}
                onChange={e => patch(i, { num: e.target.value === '' ? undefined : Number(e.target.value) })}
              />{' '}
              <label>
                <input type="checkbox" checked={ch.enabled !== false}
                  onChange={e => patch(i, { enabled: e.target.checked })} /> Shown
              </label>{' '}
              <button type="button" disabled={draft.length <= 1} onClick={() => removeChannel(i)}>Remove</button>
            </legend>

            <p className={poolSize === 0 ? 'channel-editor-warn' : 'channel-editor-hint'}>
              {ch.enabled === false
                ? 'Hidden from the guide.'
                : poolSize === undefined
                  ? 'Pool size unknown until EPG loads.'
                  : poolSize === 0
                    ? '⚠ Empty pool — check genres (must match your library exactly).'
                    : `${poolSize} programmes in pool`}
            </p>

            <label>Channel contents:{' '}
              <select value={type} onChange={e => setPoolType(i, e.target.value)}>
                <option value="genres">Movies + episodes by genre</option>
                <option value="general">General (all episodes + selected movie genres)</option>
                <option value="all">Everything (all movies + episodes)</option>
                <option value="beforeYear">Films in a year range</option>
              </select>
            </label>

            {type === 'beforeYear' && (
              <>
                <label> From year (optional):{' '}
                  <input type="number" style={{ width: '6em' }} value={ch.fromYear ?? ''} placeholder="any"
                    onChange={e => patch(i, { fromYear: e.target.value })} />
                </label>{' '}
                <label> Before year:{' '}
                  <input type="number" style={{ width: '6em' }} value={ch.beforeYear ?? ''}
                    onChange={e => patch(i, { beforeYear: e.target.value })} />
                </label>
              </>
            )}

            {type === 'genres' && (
              <label> Show:{' '}
                <select value={content} onChange={e => patch(i, { content: e.target.value })}>
                  <option value="both">Movies + episodes</option>
                  <option value="movies">Movies only</option>
                  <option value="episodes">Episodes only</option>
                </select>
              </label>
            )}

            {(type === 'genres' || type === 'general') && (
              <div className="channel-editor-genres">
                {content !== 'episodes' && (
                  <label>Movie genres (Ctrl/Cmd-click for several):
                    {genreSelect(i, 'movieGenres', movieGenres, ch.movieGenres)}
                  </label>
                )}
                {type === 'genres' && content !== 'movies' && (
                  <label>Series genres (Ctrl/Cmd-click for several):
                    {genreSelect(i, 'seriesGenres', seriesGenres, ch.seriesGenres)}
                  </label>
                )}
                <label>Exclude genres — never from this channel (Ctrl/Cmd-click):
                  {genreSelect(i, 'excludeGenres', allGenres, ch.excludeGenres)}
                </label>
              </div>
            )}
            {(type === 'all' || type === 'beforeYear') && (
              <div className="channel-editor-genres">
                <label>Exclude genres — never from this channel (Ctrl/Cmd-click):
                  {genreSelect(i, 'excludeGenres', allGenres, ch.excludeGenres)}
                </label>
              </div>
            )}

            <div className="channel-editor-extra">
              <label>Movie order:{' '}
                <select value={ch.movieOrder || 'shuffle'} onChange={e => patch(i, { movieOrder: e.target.value })}>
                  <option value="shuffle">Shuffle (default)</option>
                  <option value="oldest">Oldest first</option>
                  <option value="newest">Newest first</option>
                  <option value="az">A–Z by title</option>
                </select>
              </label>{' '}
              {type !== 'beforeYear' && (
                <label>
                  <input type="checkbox" checked={ch.includeSpecials !== false}
                    onChange={e => patch(i, { includeSpecials: e.target.checked })} /> Include Season 0 specials
                </label>
              )}{' '}
              <label>Max rating:{' '}
                <select value={ch.maxRatingLevel ?? ''} onChange={e => patch(i, { maxRatingLevel: e.target.value })}>
                  <option value="">Any (watershed applies)</option>
                  {RATING_LABELS.map((label, lvl) => <option key={lvl} value={lvl}>{label}</option>)}
                </select>
              </label>{' '}
              <label>Watershed hour (blank = global {watershedHour}):{' '}
                <input type="number" min="0" max="23" style={{ width: '4em' }} value={ch.watershedHour ?? ''}
                  onChange={e => patch(i, { watershedHour: e.target.value })} />
              </label>
            </div>

            <div className="channel-editor-extra">
              <label>Reshuffle salt (blank = default; change + Save reshuffles only this channel):{' '}
                <input value={ch.salt || ''} onChange={e => patch(i, { salt: e.target.value })} />
              </label>{' '}
              <button type="button" onClick={() => patch(i, { salt: Math.random().toString(36).slice(2, 8) })}>↻ New shuffle</button>{' '}
              <label>Night name (after watershed, optional):{' '}
                <input value={ch.nightName || ''} onChange={e => patch(i, { nightName: e.target.value })} />
              </label>{' '}
              <label>Nightly film at (optional):{' '}
                <input type="time" value={ch.filmAt || ''} onChange={e => patch(i, { filmAt: e.target.value })} />
              </label>
            </div>
          </fieldset>
        )
      })}

      <button type="button" onClick={addChannel}>+ Add channel</button>

      <div className="channel-editor-global">
        <label>Schedule seed (any string; change reshuffles everything):{' '}
          <input value={draftSeed} onChange={e => setDraftSeed(e.target.value)} />
        </label>{' '}
        <label>Watershed hour (0–23):{' '}
          <input type="number" min="0" max="23" style={{ width: '4em' }} value={draftWatershed}
            onChange={e => setDraftWatershed(e.target.value)} />
        </label>
      </div>

      <div className="channel-editor-actions">
        <button type="button" className="primary" onClick={handleSave}>Save lineup</button>{' '}
        <button type="button" onClick={onReset}>Reset to config.json</button>{' '}
        <button type="button" onClick={onExport}>Export config.json</button>{' '}
        <label className="channel-editor-import">
          Import config.json <input type="file" accept=".json,application/json" onChange={handleImport} />
        </label>
      </div>
    </section>
  )
}
