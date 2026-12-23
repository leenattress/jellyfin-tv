// Fetch recent sci-fi / action / horror shows from the TVmaze API and
// store them locally (media/shows.json + media/posters/*.jpg) so
// Storybook examples read local files at build time - no runtime
// network dependency and no API calls while browsing stories.
//
// Data: TVmaze (https://www.tvmaze.com), CC BY-SA 4.0 - attribution is
// included in the demo footer. Poster images are TVmaze-hosted
// medium_portrait crops (display-sized per research doc 06).
//
// Usage: node scripts/fetch-media.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const mediaDir = join(pkgRoot, 'media');
const postersDir = join(mediaDir, 'posters');
mkdirSync(postersDir, { recursive: true });

const SEEDS = {
  'Sci-Fi': [
    'Severance', 'Dark', 'Westworld', 'Fallout', 'Silo', 'Foundation',
    'For All Mankind', '3 Body Problem', 'Resident Alien', 'The Expanse',
  ],
  Action: [
    'Reacher', 'The Boys', 'Jack Ryan', 'Slow Horses', 'The Recruit',
    'Cobra Kai', 'Warrior', 'Daredevil: Born Again',
  ],
  Horror: [
    'The Haunting of Hill House', 'Wednesday', 'Yellowjackets', 'From',
    'Evil', 'The Walking Dead', 'American Horror Story', "Locke & Key",
  ],
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function searchShow(query) {
  const res = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`, {
    headers: { 'User-Agent': 'tenfoot-media-fetch/1.0 (dev fixture builder)' },
  });
  if (!res.ok) throw new Error(`search ${query}: HTTP ${res.status}`);
  const hits = await res.json();
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const exact = hits.find(h => norm(h.show.name) === norm(query));
  return (exact ?? hits[0])?.show ?? null;
}

function durationChip(s) {
  const mins = s.averageRuntime ?? s.runtime;
  if (!mins) return undefined;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

const out = { source: 'TVmaze', licence: 'CC BY-SA 4.0', attribution: 'https://www.tvmaze.com', shelves: {} };
let total = 0;

for (const [genre, titles] of Object.entries(SEEDS)) {
  const entries = [];
  for (const title of titles) {
    await sleep(220); // stay well under TVmaze 20 calls / 10s
    const s = await searchShow(title);
    if (!s) { console.warn(`MISS ${title}`); continue; }
    const file = `${s.id}.jpg`;
    if (s.image?.medium) {
      await sleep(120);
      const img = await fetch(s.image.medium, { headers: { 'User-Agent': 'tenfoot-media-fetch/1.0 (dev fixture builder)' } });
      if (!img.ok) { console.warn(`IMG FAIL ${title}: HTTP ${img.status}`); continue; }
      writeFileSync(join(postersDir, file), Buffer.from(await img.arrayBuffer()));
    }
    entries.push({
      id: s.id,
      title: s.name,
      subtitle: s.premiered ? s.premiered.slice(0, 4) : undefined,
      premiered: s.premiered ?? undefined,
      duration: durationChip(s),
      rating: s.rating?.average ?? undefined,
      genres: s.genres ?? [],
      status: s.status,
      summary: s.summary
        ? (() => {
            const clean = s.summary.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            if (clean.length <= 300) return clean;
            const cut = clean.slice(0, 300);
            return cut.slice(0, cut.lastIndexOf(' ')) + '…';
          })()
        : undefined,
      artwork: file,
    });
    total++;
    console.log(`${genre}: ${s.name} (${s.premiered?.slice(0, 4) ?? '?'}) -> ${file}`);
  }
  out.shelves[genre] = entries;
}

// Hero backdrop: full-size original for the featured show only (the
// 210px tile poster stretches too soft across a hero band).
const HERO_ID = 49041; // Fallout
const heroEntry = Object.values(out.shelves).flat().find(s => s.id === HERO_ID);
if (heroEntry) {
  const showRes = await fetch(`https://api.tvmaze.com/shows/${HERO_ID}`, {
    headers: { 'User-Agent': 'tenfoot-media-fetch/1.0 (dev fixture builder)' },
  });
  const show = await showRes.json();
  const original = show.image?.original;
  if (original) {
    await sleep(150);
    const img = await fetch(original, { headers: { 'User-Agent': 'tenfoot-media-fetch/1.0 (dev fixture builder)' } });
    if (img.ok) {
      writeFileSync(join(postersDir, `${HERO_ID}-backdrop.jpg`), Buffer.from(await img.arrayBuffer()));
      console.log(`backdrop: ${HERO_ID}-backdrop.jpg`);
    }
  }
}

writeFileSync(join(mediaDir, 'shows.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`\nwrote ${total} shows to media/shows.json + media/posters/`);
