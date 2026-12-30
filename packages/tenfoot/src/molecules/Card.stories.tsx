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
const banner = (seed: string) => `https://picsum.photos/seed/${seed}-wide/800/450`;

const FILMS = [
  { title: 'The Long Voyage', subtitle: '2024', seed: 'voyage', duration: '2h 08m' },
  { title: 'Static Bloom', subtitle: '2023', seed: 'bloom', badge: 'NEW' },
  { title: 'The Absolutely Tremendous Voyage of the Cartographer Who Charted the Unchartable Coast', subtitle: '2024', seed: 'longvoyage', duration: '3h 12m' },
  { title: 'Harbour Lights', subtitle: '2025', seed: 'harbour', duration: '1h 42m' },
  { title: 'Iron Meadow', subtitle: '2022', seed: 'meadow' },
  { title: 'Paper Moon Diner', subtitle: '2024', seed: 'diner', duration: '1h 35m' },
];

function TitleRowDemo() {
  const [activated, setActivated] = useState<string | null>(null);
  return (
    <FocusProvider initialFocusKey="film-0">
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        {FILMS.slice(0, 4).map((f, i) => (
          <Card
            key={f.seed}
            focusKey={`film-${i}`}
            title={f.title}
            subtitle={f.subtitle}
            duration={f.duration}
            badge={f.badge}
            artworkSrc={poster(f.seed)}
            style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }}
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

export const TitleRow: Story = {
  render: () => <TitleRowDemo />,
};

export const LongTitles: Story = {
  render: () => (
    <FocusProvider initialFocusKey="long-0">
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        <Card
          focusKey="long-0"
          title="The Absolutely Tremendous Voyage of the Cartographer Who Charted the Unchartable Coast"
          subtitle="2024"
          duration="3h 12m"
          artworkSrc={poster('longvoyage')}
          style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }}
        />
        <Card
          focusKey="long-1"
          title="Harbour Lights"
          subtitle="2025"
          artworkSrc={poster('harbour')}
          style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }}
        />
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Long titles and genres ellipsise to one line: card height never changes.
        The full text stays in the card accessible label (hover a card on desktop to see it).
      </p>
    </FocusProvider>
  ),
};

export const BannerRow: Story = {
  render: () => (
    <FocusProvider initialFocusKey="banner-0">
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        <Card
          focusKey="banner-0"
          aspect="banner"
          title="The Long Voyage"
          subtitle="Continue watching"
          duration="2h 08m"
          progress={0.65}
          artworkSrc={banner('voyage')}
        />
        <Card
          focusKey="banner-1"
          aspect="banner"
          title="Static Bloom"
          subtitle="2023"
          badge="NEW"
          artworkSrc={banner('bloom')}
        />
        <Card
          focusKey="banner-2"
          aspect="banner"
          title="Harbour Lights"
          subtitle="2025"
          progress={0.2}
          artworkSrc={banner('harbour')}
        />
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Horizontal 16:9 banner cards for video-centric rows (Continue watching, episodes, clips). Default width is 112 cadence units.
      </p>
    </FocusProvider>
  ),
  parameters: {
    docs: { description: { story: '16:9 horizontal banner cards with text below, fixed-corner badges and progress; focus ring wraps the whole cell.' } },
  },
};

export const BannerTitleInArt: Story = {
  render: () => (
    <FocusProvider initialFocusKey="banner-art-0">
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        {FILMS.slice(0, 2).map((f, i) => (
          <Card
            key={f.seed}
            focusKey={`banner-art-${i}`}
            aspect="banner"
            title={f.title}
            titlePlacement="in-art"
            artworkSrc={banner(f.seed)}
          />
        ))}
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Banner with title baked into the artwork (Fire TV style). Pick one title model per row and keep it consistent.
      </p>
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
            style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }}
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
        <Card focusKey="state-0" title="Selected" subtitle="2024" artworkSrc={poster('sel')} selected style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }} />
        <Card focusKey="state-1" title="Half watched" subtitle="2024" artworkSrc={poster('half')} progress={0.45} style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }} />
        <Card focusKey="state-2" title="Unavailable" subtitle="Rights expired" artworkSrc={poster('gone')} disabled style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }} />
        <Card focusKey="state-3" title="No artwork" subtitle="Text fallback" style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }} />
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Selected shows a check, not colour alone. Disabled cards never take focus:
        arrow past Unavailable and focus skips it.
      </p>
    </FocusProvider>
  ),
};
