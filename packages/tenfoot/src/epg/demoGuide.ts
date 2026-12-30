import type { GuideChannel, GuideProgramme } from './types.js';
import mediaData from '../../media/shows.json';

export interface ShowEntry {
  id: number;
  title: string;
  subtitle?: string;
  duration?: string;
  rating?: number;
  genres?: string[];
  summary?: string;
  artwork?: string;
}

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;
export const DAY_START = Date.UTC(2026, 11, 30, 18, 0);
export const DEMO_INITIAL_WINDOW = DAY_START + 2 * HOUR; // 20:00
export const DEMO_NOW = DAY_START + 2 * HOUR + 15 * MINUTE; // 20:15
export const DST_NOW = Date.UTC(2026, 10, 1, 5, 45);
export const DST_WINDOW = Date.UTC(2026, 10, 1, 4, 30);

const posterUrls = import.meta.glob<string>('../../media/posters/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function posterFor(id: number): string | undefined {
  const key = Object.keys(posterUrls).find(k => k.endsWith(`/${id}.jpg`));
  return key ? posterUrls[key] : undefined;
}

const logoUrls = import.meta.glob<string>('../../media/logos/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function logoFor(filename: string): string | undefined {
  const key = Object.keys(logoUrls).find(k => k.endsWith(`/${filename}`));
  return key ? logoUrls[key] : undefined;
}

const shelves = mediaData.shelves as Record<string, ShowEntry[]>;
const SCIFI = shelves['Sci-Fi'] ?? [];
const ACTION = shelves.Action ?? [];
const HORROR = shelves.Horror ?? [];

type Block = [startMin: number, durationMin: number, showIndex: number, extra?: Partial<GuideProgramme>];

function makeChannel(
  id: string,
  number: number,
  name: string,
  picks: ShowEntry[],
  blocks: Block[],
  logoUrl?: string,
): GuideChannel {
  return {
    id,
    number,
    name,
    logoUrl,
    programmes: blocks.map(([startMin, durationMin, showIndex, extra], index) => {
      const show = picks[showIndex % picks.length];
      return {
        id: `${id}-${index}`,
        title: show?.title ?? 'Untitled',
        startMs: DAY_START + startMin * MINUTE,
        endMs: DAY_START + (startMin + durationMin) * MINUTE,
        description: show?.summary,
        artworkSrc: show ? posterFor(show.id) : undefined,
        year: show?.subtitle ? Number(show.subtitle) : undefined,
        rating: show?.rating !== undefined ? show.rating.toFixed(1) : undefined,
        episodeCode: index % 2 === 0 ? `S1 E${index + 1}` : undefined,
        genre: show?.genres?.[0],
        runtime: `${durationMin}m`,
        ...extra,
      };
    }),
  };
}

function newsChannel(name: string, number: number, logoUrl?: string): GuideChannel {
  const titles = ['News Update', 'Weather', 'Headlines', 'Sport'];
  const programmes: GuideProgramme[] = [];
  for (let start = 60; start < 360; start += 15) {
    const index = (start - 60) / 15;
    programmes.push({
      id: `news-${index}`,
      title: titles[index % titles.length],
      startMs: DAY_START + start * MINUTE,
      endMs: DAY_START + (start + 15) * MINUTE,
      description: 'Short-form bulletin.',
      genre: 'News',
      runtime: '15m',
    });
  }
  return { id: 'news', number, name, logoUrl, programmes };
}

export const DEMO_CHANNELS: GuideChannel[] = [
  makeChannel('scifi', 101, 'BBC One', SCIFI, [
    [60, 90, 0],
    [150, 45, 1],
    [195, 8, 2],
    [203, 97, 3],
    [300, 120, 4],
  ], logoFor('bbc-one-uk.png')),
  makeChannel('action', 103, 'ITV1', ACTION, [
    [60, 30, 0],
    [90, 90, 1],
    [210, 45, 2],
    [255, 15, 3],
    [270, 90, 4],
  ], logoFor('itv-1-uk.png')),
  makeChannel('horror', 104, 'Channel 4', HORROR, [
    [60, 60, 0],
    [150, 60, 1],
    [210, 60, 2, { locked: true }],
    [300, 180, 3],
  ], logoFor('channel-4-uk.png')),
  makeChannel('drama', 105, 'Sky Atlantic', [...SCIFI, ...ACTION], [
    [60, 110, 2],
    [180, 70, 3],
    [255, 45, 4],
    [310, 110, 5],
  ], logoFor('sky-atlantic-icon-uk.png')),
  newsChannel('BBC News', 106, logoFor('bbc-news-uk.png')),
  {
    id: 'movies',
    number: 107,
    name: 'Film4',
    logoUrl: logoFor('film-4-uk.png'),
    programmes: [
      {
        id: 'movies-0',
        title: 'The Long Voyage',
        startMs: DAY_START + 90 * MINUTE,
        endMs: DAY_START + 300 * MINUTE,
        description: 'A cartographer charts a coastline that should not exist, and crews keep vanishing from her maps.',
        artworkSrc: posterFor(49041),
        year: 2024,
        rating: '12',
        genre: 'Adventure',
        runtime: '3h 30m',
      },
      {
        id: 'movies-1',
        title: 'Late Feature',
        startMs: DAY_START + 300 * MINUTE,
        endMs: DAY_START + 420 * MINUTE,
        year: 1998,
        rating: '15',
        genre: 'Thriller',
        runtime: '2h',
      },
    ],
  },
  { id: 'no-epg', number: 199, name: 'No EPG', programmes: [], scheduleState: 'no-data' },
];

export const DST_CHANNEL: GuideChannel = {
  id: 'dst',
  number: 1,
  name: 'Fall Back Channel',
  programmes: [
    {
      id: 'dst-0',
      title: 'Overnight Film',
      startMs: Date.UTC(2026, 10, 1, 4, 0),
      endMs: Date.UTC(2026, 10, 1, 7, 0),
      description: 'Runs through the repeated 01:00 hour on fall-back night.',
      artworkSrc: posterFor(1825),
    },
  ],
};

export const DEMO_HOUR = HOUR;
export const DEMO_MINUTE = MINUTE;