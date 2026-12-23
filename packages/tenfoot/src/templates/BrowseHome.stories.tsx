import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Focusable } from '../focus/Focusable.js';
import { BrowseHome, type BrowseShelfData } from './BrowseHome.js';
import type { RailItem } from '../organisms/Rail.js';

const meta = {
  title: 'Templates/BrowseHome',
  component: BrowseHome,
  args: {
    railItems: [{ key: 'home', label: 'Home' }],
    shelves: [],
    initialFocusKey: 'rail-home',
  },
} satisfies Meta<typeof BrowseHome>;

export default meta;
type Story = StoryObj<typeof meta>;

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const RAIL: RailItem[] = [
  { key: 'home', label: 'Home', active: true, icon: <Icon><path d="M3 11.5 12 3l9 8.5" /><path d="M5.5 10v10h13V10" /></Icon> },
  { key: 'guide', label: 'Guide', icon: <Icon><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M8 5v14M16 5v14" /></Icon> },
  { key: 'search', label: 'Search', icon: <Icon><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></Icon> },
  { key: 'library', label: 'Library', icon: <Icon><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></Icon> },
  { key: 'settings', label: 'Settings', icon: <Icon><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></Icon> },
];

interface FilmEntry {
  title: string;
  subtitle: string;
  seed?: string;
  duration?: string;
  badge?: string;
  artwork?: string;
}

// Example data. The Expanse entry is real TVmaze data (show 1825,
// fetched from api.tvmaze.com): name/title, premiered year as subtitle,
// medium_portrait artwork, averageRuntime as duration chip. TVmaze data
// is CC BY-SA 4.0 - attribution in the demo footer below.
const FILMS: FilmEntry[] = [
  { title: 'The Long Voyage', subtitle: '2024', seed: 'voyage', duration: '2h 08m', badge: 'NEW' },
  {
    title: 'The Expanse',
    subtitle: '2015',
    duration: '55m',
    artwork: 'https://static.tvmaze.com/uploads/images/medium_portrait/445/1114081.jpg',
  },
  { title: 'The Absolutely Tremendous Voyage of the Cartographer Who Charted the Unchartable Coast', subtitle: '2024', seed: 'longvoyage' },
  { title: 'Harbour Lights', subtitle: '2025', seed: 'harbour', duration: '1h 42m' },
  { title: 'Iron Meadow', subtitle: '2022', seed: 'meadow' },
  { title: 'Paper Moon Diner', subtitle: '2024', seed: 'diner', duration: '1h 35m' },
  { title: 'Glass Orchard', subtitle: '2023', seed: 'orchard' },
  { title: 'Winter Signal', subtitle: '2025', seed: 'signal' },
  { title: 'Copper Canyon', subtitle: '2021', seed: 'canyon' },
];

const poster = (seed: string) => `https://picsum.photos/seed/${seed}/400/600`;

function buildShelves(log: (msg: string) => void): BrowseShelfData[] {
  return [
    {
      title: 'Recently added',
      cards: FILMS.slice(0, 6).map((f, i) => ({
        focusKey: `new-${i}`,
        title: f.title,
        subtitle: f.subtitle,
        badge: f.badge,
        duration: f.duration,
        artworkSrc: f.artwork ?? poster(f.seed ?? ''),
        style: { width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' },
        onActivate: () => log(`Playing ${f.title}`),
      })),
    },
    {
      title: 'Continue watching',
      cards: FILMS.slice(0, 4).map((f, i) => ({
        focusKey: `cont-${i}`,
        title: f.title,
        subtitle: f.subtitle,
        progress: (i + 2) / 5,
        artworkSrc: f.artwork ?? poster(f.seed ?? ''),
        style: { width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' },
        onActivate: () => log(`Resuming ${f.title}`),
      })),
    },
    {
      title: 'Because you watched',
      cards: FILMS.slice(2).map((f, i) => ({
        focusKey: `bec-${i}`,
        title: f.title,
        subtitle: f.subtitle,
        artworkSrc: f.artwork ?? poster(f.seed ?? ''),
        style: { width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' },
        onActivate: () => log(`Opening ${f.title}`),
      })),
    },
  ];
}

function HeroActions({ onAction }: { onAction?: (msg: string) => void }) {
  return (
    <>
      <Focusable focusKey="hero-play" className="tf-button tf-focusable" data-variant="primary" neighbours={{ right: 'hero-more' }} onActivate={() => onAction?.('Playing The Long Voyage')}>
        Play
      </Focusable>
      <Focusable focusKey="hero-more" className="tf-button tf-focusable" neighbours={{ left: 'hero-play' }} onActivate={() => onAction?.('More info: The Long Voyage')}>
        More info
      </Focusable>
    </>
  );
}

function BrowseDemo({ withHero = true, animate = true }: { withHero?: boolean; animate?: boolean }) {
  const [log, setLog] = useState<string[]>([]);
  const note = (msg: string) => setLog(prev => [...prev.slice(-2), msg]);
  return (
    <div>
      <BrowseHome
        railItems={RAIL}
        onRailSelect={key => note(`Rail: ${key}`)}
        initialFocusKey="hero-play"
        animateFocus={animate}
        hero={withHero ? {
          title: 'The Long Voyage',
          meta: ['2024', 'Drama', '2h 08m', 'PG-13'],
          description: 'A cartographer charts a coastline that should not exist, and crews keep vanishing from her maps.',
          badge: 'NEW',
          artworkSrc: 'https://picsum.photos/seed/hero-voyage/1600/900',
          actions: <HeroActions onAction={note} />,
          pages: 4,
          activePage: 0,
        } : undefined}
        shelves={buildShelves(note)}
      />
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        {log.length ? log.join(' · ') : 'Everything here is keyboard driven: rail expands on focus, arrows move, Enter activates.'}
      </p>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', fontSize: 'var(--tf-font-meta)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 2)' }}>
        The Expanse tile: show data and artwork from{' '}
        <a href="https://www.tvmaze.com" target="_blank" rel="noreferrer">TVmaze</a>{' '}
        (CC BY-SA 4.0), mapped name/premiered-year/portrait-art/average-runtime onto the tile.
      </p>
    </div>
  );
}

export const FullBrowse: Story = {
  render: () => <BrowseDemo />,
};

export const StaticFocusRings: Story = {
  render: () => <BrowseDemo animate={false} />,
  parameters: {
    docs: { description: { story: 'Same template with animateFocus off: per-element rings instead of the tweened overlay ring.' } },
  },
};

export const ShelvesOnly: Story = {
  render: () => (
    <BrowseHome
      railItems={RAIL}
      initialFocusKey="new-0"
      hero={undefined}
      shelves={buildShelves(() => undefined)}
    />
  ),
};

export const EmptyShelves: Story = {
  render: () => (
    <BrowseHome
      railItems={RAIL}
      initialFocusKey="rail-home"
      shelves={[
        { title: 'Your list', cards: [], emptyLabel: 'Nothing saved yet. Press OK on any title to add it here.' },
        { title: 'Recently added', cards: buildShelves(() => undefined)[0].cards },
      ]}
    />
  ),
};
