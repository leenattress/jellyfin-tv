import { useState } from 'react'
import { fetchEpgData } from '../lib/jellyfin.js'
import { clearScheduleCache } from '../lib/epg/schedule.js'

// EPG library data: pools per channel plus the lists the UI needs
// (all episodes for slots, series names, genre lists for the editor).
// Session identity (user/token) stays with the host component; this
// hook only loads and holds data.
export function useEpgData({ setStatus, setError }) {
  const [pools, setPools] = useState(null)
  const [allEpisodes, setAllEpisodes] = useState([])
  const [seriesNames, setSeriesNames] = useState([])
  const [movieGenres, setMovieGenres] = useState([])
  const [seriesGenres, setSeriesGenres] = useState([])
  const [viewsList, setViewsList] = useState([])
  const [fetchProgress, setFetchProgress] = useState(null)

  async function loadEpg(base, username, tokenValue, views) {
    try {
      setStatus('Loading EPG data…')
      setFetchProgress(0)
      clearScheduleCache()
      const data = await fetchEpgData(base, username, tokenValue, views, (p) => {
        setFetchProgress(p)
        setStatus(`Loading EPG data… ${Math.round(p * 100)}%`)
      })
      console.log('[EPG] pools:', Object.fromEntries(Object.entries(data.pools).map(([id, pool]) => [id, pool.length])))
      setPools(data.pools)
      setAllEpisodes(data.allEpisodes)
      setSeriesNames(data.seriesNames)
      setMovieGenres(data.movieGenres || [])
      setSeriesGenres(data.seriesGenres || [])
      setStatus(`Logged in as ${username} - EPG ready`)
    } catch (err) {
      setError(err.message)
    } finally {
      setFetchProgress(null)
    }
  }

  function resetEpg() {
    setPools(null)
    setAllEpisodes([])
    setSeriesNames([])
    setViewsList([])
    setMovieGenres([])
    setSeriesGenres([])
    setFetchProgress(null)
  }

  return {
    pools, allEpisodes, seriesNames, movieGenres, seriesGenres, viewsList, fetchProgress,
    setViewsList, loadEpg, resetEpg,
  }
}
