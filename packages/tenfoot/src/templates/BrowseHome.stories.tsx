import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Focusable } from '../focus/Focusable.js';
import { BrowseHome, type BrowseShelfData } from './BrowseHome.js';
import type { CardAspect } from '../molecules/Card.js';
import { ThemeBar } from '../molecules/ThemeBar.js';
import type { RailItem } from '../organisms/Rail.js';
import { tenfootTheme, themeStyleVars, type TenfootTheme } from '../tokens.js';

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

// Example data: real TVmaze shows fetched into packages/tenfoot/media/
// by scripts/fetch-media.mjs (shows.json + local posters). TVmaze data
// is CC BY-SA 4.0 - attribution in the demo footer below.
import mediaData from '../../media/shows.json';

interface ShowEntry {
  id: number;
  title: string;
  subtitle?: string;
  duration?: string;
  rating?: number;
  genres?: string[];
  summary?: string;
  artwork: string;
}

const posterUrls = import.meta.glob<string>('../../media/posters/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
});

function posterFor(id: number): string | undefined {
  const key = Object.keys(posterUrls).find(k => k.endsWith(`/${id}.jpg`));
  return key ? posterUrls[key] : undefined;
}

const backdropUrls = import.meta.glob<string>('../../media/posters/*-backdrop.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
});

function backdropFor(id: number): string | undefined {
  const key = Object.keys(backdropUrls).find(k => k.endsWith(`/${id}-backdrop.jpg`));
  return key ? backdropUrls[key] : undefined;
}

function toCard(show: ShowEntry, focusKey: string, log: (msg: string) => void, extra?: { progress?: number; aspect?: CardAspect }) {
  const aspect: CardAspect = extra?.aspect ?? 'poster';
  return {
    focusKey,
    aspect,
    title: show.title,
    subtitle: show.subtitle,
    duration: show.duration,
    badge: show.subtitle && Number(show.subtitle) >= 2024 ? 'NEW' : undefined,
    progress: extra?.progress,
    artworkSrc: aspect === 'banner'
      ? backdropFor(show.id) ?? posterFor(show.id)
      : posterFor(show.id),
    style: aspect === 'banner'
      ? undefined
      : { width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' },
    onActivate: () => log(`Playing ${show.title}`),
  };
}

function shelfShows(genre: string): ShowEntry[] {
  return (mediaData.shelves as Record<string, ShowEntry[]>)[genre] ?? [];
}

function findShow(id: number): ShowEntry | undefined {
  const all = Object.values(mediaData.shelves).flat() as ShowEntry[];
  return all.find(s => s.id === id);
}

function buildShelves(log: (msg: string) => void): BrowseShelfData[] {
  const continueIds = [49041, 44933, 1825, 54723, 43031]; // Fallout, Severance, Expanse, FROM, Reacher
  const progress = [0.7, 0.35, 0.85, 0.5, 0.2];
  return [
    {
      title: 'Continue watching',
      aspect: 'banner',
      cards: continueIds.flatMap((id, i) => {
        const show = findShow(id);
        return show ? [toCard(show, `cont-${i}`, log, { progress: progress[i], aspect: 'banner' })] : [];
      }),
    },
    {
      title: 'Sci-Fi',
      aspect: 'poster',
      cards: shelfShows('Sci-Fi').map((s, i) => toCard(s, `scifi-${i}`, log)),
    },
    {
      title: 'Action',
      aspect: 'poster',
      cards: shelfShows('Action').map((s, i) => toCard(s, `action-${i}`, log)),
    },
    {
      title: 'Horror',
      aspect: 'poster',
      cards: shelfShows('Horror').map((s, i) => toCard(s, `horror-${i}`, log)),
    },
  ];
}

function HeroActions({ onAction }: { onAction?: (msg: string) => void }) {
  return (
    <>
      <Focusable focusKey="hero-play" className="tf-button tf-focusable" data-variant="primary" neighbours={{ right: 'hero-more' }} onActivate={() => onAction?.('Playing Fallout')}>
        Play
      </Focusable>
      <Focusable focusKey="hero-more" className="tf-button tf-focusable" neighbours={{ left: 'hero-play' }} onActivate={() => onAction?.('More info: Fallout')}>
        More info
      </Focusable>
    </>
  );
}

function TemplateShell({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<TenfootTheme>(tenfootTheme);
  return (
    <div
      className="tf-root"
      style={{
        ...themeStyleVars(theme),
        background: 'var(--tf-bg)',
        color: 'var(--tf-text)',
      }}
    >
      <ThemeBar theme={theme} onThemeChange={setTheme} />
      {children}
    </div>
  );
}

function BrowseDemo({ withHero = true, animate = true }: { withHero?: boolean; animate?: boolean }) {
  const [log, setLog] = useState<string[]>([]);
  const note = (msg: string) => setLog(prev => [...prev.slice(-2), msg]);
  const heroShow = findShow(49041); // Fallout (TVmaze) - hero from the same local fixture
  return (
    <TemplateShell>
      <div>
        <BrowseHome
          railItems={RAIL}
          onRailSelect={key => note(`Rail: ${key}`)}
          initialFocusKey="hero-play"
          animateFocus={animate}
          hero={withHero && heroShow ? {
            title: heroShow.title,
            meta: [heroShow.subtitle, ...(heroShow.genres ?? []).slice(0, 2), heroShow.duration].filter(Boolean) as string[],
            description: heroShow.summary,
            badge: 'NEW',
            artworkSrc: backdropFor(heroShow.id) ?? posterFor(heroShow.id),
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
          Show data and posters from{' '}
          <a href="https://www.tvmaze.com" target="_blank" rel="noreferrer">TVmaze</a>{' '}
          (CC BY-SA 4.0), fetched locally by scripts/fetch-media.mjs into media/.
        </p>
      </div>
    </TemplateShell>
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
    <TemplateShell>
      <BrowseHome
        railItems={RAIL}
        initialFocusKey="new-0"
        hero={undefined}
        shelves={buildShelves(() => undefined)}
      />
    </TemplateShell>
  ),
};

export const EmptyShelves: Story = {
  render: () => (
    <TemplateShell>
      <BrowseHome
        railItems={RAIL}
        initialFocusKey="rail-home"
        shelves={[
          { title: 'Your list', cards: [], emptyLabel: 'Nothing saved yet. Press OK on any title to add it here.' },
          { title: 'Recently added', aspect: 'poster', cards: buildShelves(() => undefined)[1].cards },
        ]}
      />
    </TemplateShell>
  ),
};
