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

const FILMS = [
  { title: 'The Long Voyage', meta: '2024 - Drama', seed: 'voyage', duration: '2h 08m' },
  { title: 'Static Bloom', meta: '2023 - Sci-Fi', seed: 'bloom' },
  { title: 'Harbour Lights', meta: '2025 - Romance', seed: 'harbour', duration: '1h 42m' },
  { title: 'Iron Meadow', meta: '2022 - Western', seed: 'meadow' },
  { title: 'Paper Moon Diner', meta: '2024 - Comedy', seed: 'diner', duration: '1h 35m' },
  { title: 'Glass Orchard', meta: '2023 - Thriller', seed: 'orchard' },
  { title: 'Winter Signal', meta: '2025 - Mystery', seed: 'signal' },
  { title: 'Copper Canyon', meta: '2021 - Adventure', seed: 'canyon' },
];

const poster = (seed: string) => `https://picsum.photos/seed/${seed}/400/600`;
const landscape = (seed: string) => `https://picsum.photos/seed/${seed}/640/360`;

function buildShelves(log: (msg: string) => void): BrowseShelfData[] {
  return [
    {
      title: 'Recently added',
      cards: FILMS.slice(0, 6).map((f, i) => ({
        focusKey: `new-${i}`,
        title: f.title,
        titlePlacement: 'in-art' as const,
        badge: i < 2 ? 'NEW' : undefined,
        duration: f.duration,
        artworkSrc: poster(f.seed),
        style: { width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 37.5)' },
        onActivate: () => log(`Playing ${f.title}`),
      })),
    },
    {
      title: 'Continue watching',
      cards: FILMS.slice(0, 4).map((f, i) => ({
        focusKey: `cont-${i}`,
        title: f.title,
        meta: `${f.meta} - ${90 - i * 20}m left`,
        ratio: 'landscape' as const,
        progress: (i + 2) / 5,
        artworkSrc: landscape(f.seed),
        style: { width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 72.5)' },
        onActivate: () => log(`Resuming ${f.title}`),
      })),
    },
    {
      title: 'Because you watched',
      cards: FILMS.slice(2).map((f, i) => ({
        focusKey: `bec-${i}`,
        title: f.title,
        meta: f.meta,
        artworkSrc: poster(f.seed),
        style: { width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 37.5)' },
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
