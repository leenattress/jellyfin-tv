import { useEffect, useState } from 'react'
import { fetchItemDetails, imageUrl, backdropUrl } from '../lib/jellyfin.js'

function fmtRuntime(ticks) {
  if (!ticks) return null
  const mins = Math.round(ticks / 1e7 / 60)
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

function personLine(people, type, label) {
  const names = (people || []).filter(p => p.Type === type).map(p => p.Name)
  return names.length ? `${label}: ${names.join(', ')}` : null
}

// Full-screen description of the previewed show, built from a
// detailed item fetch (overview, ratings, cast, images).
export default function MoreInfo({ item, base, username, token, userId, onClose }) {
  const [details, setDetails] = useState(null)
  const [series, setSeries] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchItemDetails(base, username, token, userId, item.Id)
      .then((d) => {
        if (cancelled) return
        setDetails(d)
        if (d.Type === 'Episode' && d.SeriesId) {
          fetchItemDetails(base, username, token, userId, d.SeriesId)
            .then(s => { if (!cancelled) setSeries(s) })
            .catch(() => {})
        }
      })
      .catch((err) => { if (!cancelled) setError(err.message) })
    return () => { cancelled = true }
  }, [base, username, token, userId, item.Id])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const d = details || item
  const overview = d.Overview || series?.Overview || ''
  const backdrop = backdropUrl(base, token, details) || backdropUrl(base, token, item)
  const posterId = d.ParentPrimaryImageItemId && d.Type === 'Episode' ? d.ParentPrimaryImageItemId : d.Id
  const isEpisode = d.Type === 'Episode'
  const title = isEpisode && d.SeriesName ? d.SeriesName : d.Name
  const subtitle = isEpisode
    ? [
        d.ParentIndexNumber != null && d.IndexNumber != null ? `S${d.ParentIndexNumber} E${d.IndexNumber}` : null,
        d.Name !== title ? d.Name : null,
      ].filter(Boolean).join(' - ')
    : null
  const runtime = fmtRuntime(d.RunTimeTicks)
  const meta = [
    d.ProductionYear,
    runtime,
    d.OfficialRating,
    d.Genres?.join(' · '),
  ].filter(Boolean).join('  ·  ')
  const directors = personLine(d.People, 'Director', 'Director')
  const writers = personLine(d.People, 'Writer', 'Writer')
  const actors = (d.People || []).filter(p => p.Type === 'Actor').slice(0, 10)

  return (
    <div className="more-info-overlay" role="dialog" aria-modal="true" aria-label={`About ${d.Name}`}>
      {backdrop && <img className="more-info-backdrop" src={backdrop} alt="" />}
      <button type="button" className="more-info-close" onClick={onClose} autoFocus>Back</button>
      <div className="more-info-content">
        <img
          className="more-info-poster"
          src={imageUrl(base, token, posterId, 'Primary', { maxWidth: 500 })}
          alt=""
          onError={e => { e.currentTarget.style.display = 'none' }}
        />
        <div className="more-info-main">
          <div className="more-info-kicker">{isEpisode ? 'Episode' : d.Type}{d.Studios?.[0]?.Name ? ` · ${d.Studios[0].Name}` : ''}</div>
          <h1 className="more-info-title">{title}</h1>
          {subtitle && <div className="more-info-subtitle">{subtitle}</div>}
          {meta && <div className="more-info-meta">{meta}</div>}
          <div className="more-info-scores">
            {d.CommunityRating != null && <span>★ {Number(d.CommunityRating).toFixed(1)} community</span>}
            {d.CriticRating != null && <span>Critics {Math.round(d.CriticRating)}%</span>}
            {directors && <span>{directors}</span>}
            {writers && <span>{writers}</span>}
          </div>
          {error && !details ? (
            <p className="more-info-error">{error}</p>
          ) : !details ? (
            <p className="more-info-loading">Loading…</p>
          ) : (
            <>
              <p className="more-info-overview">{overview || 'No description available.'}</p>
              {actors.length > 0 && (
                <div className="more-info-cast">
                  {actors.map((p, i) => (
                    <div key={`${p.Id || p.Name}-${i}`} className="more-info-person">
                      {p.Id && (
                        <img
                          className="more-info-avatar"
                          src={imageUrl(base, token, p.Id, 'Primary', { maxWidth: 160 })}
                          alt=""
                          onError={e => { e.currentTarget.style.display = 'none' }}
                        />
                      )}
                      <div className="more-info-person-name">{p.Name}</div>
                      {p.Role && <div className="more-info-person-role">{p.Role}</div>}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
