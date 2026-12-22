import { WATERSHED_HOUR } from './programming.js'

// Channel lineup: config.json (or the in-app Channels editor) can
// override it, but a built-in default lineup ships in code so a fresh
// install works with zero config. Genre names differ between movies
// and TV in Jellyfin metadata, so channels list both.
// Names reflect each pool's contents. Ids are stable slugs (saved
// slots and last-channel memory key on them) - rename freely,
// never change an id. Ch.11 films are Fantasy-only so it doesn't
// duplicate Ch.1's sci-fi films; series overlap is unavoidable since
// Jellyfin tags series with the combined "Sci-Fi & Fantasy" genre.
export const DEFAULT_CHANNELS = [
  { id: 'scifi', num: 1, name: 'DEEP SPACE', movieGenres: ['Science Fiction'], seriesGenres: ['Sci-Fi & Fantasy'] },
  { id: 'action', num: 2, name: 'FULL THROTTLE', movieGenres: ['Action'], seriesGenres: ['Action & Adventure'] },
  { id: 'thriller', num: 3, name: 'SHADOW PLAY', movieGenres: ['Thriller', 'Mystery'], seriesGenres: ['Mystery'] },
  { id: 'horror', num: 4, name: 'CREATURE FEATURE', movieGenres: ['Horror'], seriesGenres: [] },
  { id: 'comedy', num: 5, name: 'LAFF CITY', movieGenres: ['Comedy'], seriesGenres: ['Comedy'] },
  { id: 'drama', num: 6, name: 'CLOSE UP', movieGenres: ['Drama'], seriesGenres: ['Drama'] },
  { id: 'family', num: 7, name: 'KIDZ ZONE', nightName: 'MOONLIGHT MATINEE', movieGenres: ['Family', 'Animation'], seriesGenres: ['Animation', 'Kids'] },
  { id: 'retro', num: 8, name: 'REELTIME CLASSICS', movieGenres: [], seriesGenres: [], beforeYear: 2000 },
  { id: 'skyline', num: 9, name: 'THE MARQUEE', movieGenres: [], seriesGenres: [], all: true, filmAt: '21:00' },
  { id: 'networktwo', num: 10, name: 'OVERFLOW', movieGenres: [], seriesGenres: [], general: true, filmAt: '22:30' },
  { id: 'scififantasy', num: 11, name: 'SPELLBOUND', movieGenres: ['Fantasy'], seriesGenres: ['Sci-Fi & Fantasy', 'Fantasy'] },
]
export const DEFAULT_GENERAL_MOVIE_GENRES = ['Drama', 'Comedy', 'Mystery', 'Crime', 'History', 'Documentary', 'Romance']

// CHANNELS = channels shown in the guide (enabled !== false).
// CONFIGURED_CHANNELS = everything configured, including disabled
// channels, so the editor can list and re-enable them.
export let CHANNELS = []
export let CONFIGURED_CHANNELS = []

export let generalMovieGenres = [...DEFAULT_GENERAL_MOVIE_GENRES]

// Runtime config (loaded from config.json before first login, then any
// in-app editor override): sets the channel lineup and the generalist-
// channel movie genres. Missing/empty channels fall back to the
// built-in default lineup. A channels entry needs at least { id, name };
// num defaults to its position, movieGenres/seriesGenres default to [].
export function configureChannels(channels, generalGenres) {
  if (Array.isArray(generalGenres)) generalMovieGenres = generalGenres
  const list = Array.isArray(channels) && channels.length ? channels : DEFAULT_CHANNELS
  const valid = list.filter(ch => ch && ch.id && ch.name)
  const finalList = valid.length ? valid : DEFAULT_CHANNELS
  CONFIGURED_CHANNELS = finalList.map((ch, i) => ({
    movieGenres: [],
    seriesGenres: [],
    ...ch,
    num: ch.num ?? i + 1,
  }))
  const enabled = CONFIGURED_CHANNELS.filter(ch => ch.enabled !== false)
  CHANNELS = enabled.length ? enabled : CONFIGURED_CHANNELS
}

// Channels with a nightName rebrand after the watershed (e.g. kids by day,
// adult block at night) - same channel, same schedule, new identity.
export function channelDisplayName(ch, nowMs) {
  if (!ch.nightName) return ch.name
  const ws = new Date(nowMs)
  ws.setHours(WATERSHED_HOUR, 0, 0, 0)
  return nowMs >= ws.getTime() ? ch.nightName : ch.name
}
