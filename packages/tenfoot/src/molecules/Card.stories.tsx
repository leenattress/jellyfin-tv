import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusProvider } from '../focus/FocusProvider.js';
import { Card } from './Card.js';

const meta = {
  title: 'Molecules/Card',
  component: Card,
  args: { focusKey: 'story-card', title: 'Story card' },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

const poster = (seed: string) => `https://picsum.photos/seed/${seed}/400/600`;
const landscape = (seed: string) => `https://picsum.photos/seed/${seed}/640/360`;

const FILMS = [
  { title: 'The Long Voyage', meta: '2024 - Drama', seed: 'voyage', duration: '2h 08m' },
  { title: 'Static Bloom', meta: '2023 - Sci-Fi', seed: 'bloom', badge: 'NEW' },
  { title: 'Harbour Lights', meta: '2025 - Romance', seed: 'harbour', duration: '1h 42m' },
  { title: 'Iron Meadow', meta: '2022 - Western', seed: 'meadow' },
  { title: 'Paper Moon Diner', meta: '2024 - Comedy', seed: 'diner', duration: '1h 35m' },
];

function PosterRowDemo() {
  const [activated, setActivated] = useState<string | null>(null);
  return (
    <FocusProvider initialFocusKey="film-0">
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        {FILMS.map((f, i) => (
          <Card
            key={f.seed}
            focusKey={`film-${i}`}
            title={f.title}
            meta={f.meta}
            duration={f.duration}
            badge={f.badge}
            artworkSrc={poster(f.seed)}
            style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 42.5)' }}
            onActivate={() => setActivated(f.title)}
          />
        ))}
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Arrows move, Enter activates. Last activated: {activated ?? 'none'}
      </p>
    </FocusProvider>
  );
}

export const PosterRow: Story = {
  render: () => <PosterRowDemo />,
};

export const LandscapeRow: Story = {
  render: () => (
    <FocusProvider initialFocusKey="ep-0">
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        {FILMS.slice(0, 3).map((f, i) => (
          <Card
            key={f.seed}
            focusKey={`ep-${i}`}
            ratio="landscape"
            title={f.title}
            meta={`S1 E${i + 1} - ${f.meta}`}
            artworkSrc={landscape(f.seed)}
            style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 75)' }}
          />
        ))}
      </div>
    </FocusProvider>
  ),
};

export const TitleInArt: Story = {
  render: () => (
    <FocusProvider initialFocusKey="poster-0">
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        {FILMS.slice(0, 3).map((f, i) => (
          <Card
            key={f.seed}
            focusKey={`poster-${i}`}
            title={f.title}
            titlePlacement="in-art"
            artworkSrc={poster(f.seed)}
            style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 42.5)' }}
          />
        ))}
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Poster convention: title is baked into the artwork, so no text renders below.
        Screen readers still get the title via aria-label.
      </p>
    </FocusProvider>
  ),
};

export const States: Story = {
  render: () => (
    <FocusProvider initialFocusKey="state-0">
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        <Card focusKey="state-0" title="Selected" meta="2024 - Drama" artworkSrc={poster('sel')} selected style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 42.5)' }} />
        <Card focusKey="state-1" title="Half watched" meta="2024 - Drama" artworkSrc={poster('half')} progress={0.45} style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 42.5)' }} />
        <Card focusKey="state-2" title="Unavailable" meta="Rights expired" artworkSrc={poster('gone')} disabled style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 42.5)' }} />
        <Card focusKey="state-3" title="No artwork" meta="Text fallback" style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 42.5)' }} />
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Selected shows a check, not colour alone. Disabled cards never take focus:
        arrow past Unavailable and focus skips it.
      </p>
    </FocusProvider>
  ),
};
