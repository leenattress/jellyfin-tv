import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusProvider } from '../focus/FocusProvider.js';
import { Card } from '../molecules/Card.js';
import { Shelf } from './Shelf.js';

const meta = {
  title: 'Organisms/Shelf',
  component: Shelf,
} satisfies Meta<typeof Shelf>;

export default meta;
type Story = StoryObj<typeof meta>;

const poster = (seed: string) => `https://picsum.photos/seed/${seed}/400/600`;

const FILMS = [
  { title: 'The Long Voyage', subtitle: '2024', seed: 'voyage' },
  { title: 'Static Bloom', subtitle: '2023', seed: 'bloom', badge: 'NEW' },
  { title: 'Harbour Lights', subtitle: '2025', seed: 'harbour' },
  { title: 'Iron Meadow', subtitle: '2022', seed: 'meadow' },
  { title: 'Paper Moon Diner', subtitle: '2024', seed: 'diner' },
  { title: 'Glass Orchard', subtitle: '2023', seed: 'orchard' },
  { title: 'Winter Signal', subtitle: '2025', seed: 'signal' },
  { title: 'Copper Canyon', subtitle: '2021', seed: 'canyon' },
];

export const TitleShelf: Story = {
  render: () => (
    <FocusProvider initialFocusKey="shelf-title-0">
      <Shelf title="Because you watched">
        {FILMS.map((f, i) => (
          <Card
            key={f.seed}
            focusKey={`shelf-title-${i}`}
            title={f.title}
            subtitle={f.subtitle}
            badge={f.badge}
            artworkSrc={poster(f.seed)}
            style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }}
          />
        ))}
      </Shelf>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Keep pressing Right: the row scrolls to follow focus and the next card peeks at the edge.
      </p>
    </FocusProvider>
  ),
};

export const AnimatedTitleShelf: Story = {
  render: () => (
    <FocusProvider initialFocusKey="anim-title-0" animateFocus>
      <Shelf title="Because you watched (animated focus)">
        {FILMS.map((f, i) => (
          <Card
            key={f.seed}
            focusKey={`anim-title-${i}`}
            title={f.title}
            subtitle={f.subtitle}
            badge={f.badge}
            artworkSrc={poster(f.seed)}
            style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }}
          />
        ))}
      </Shelf>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        The ring tweens card to card and stays glued to the focused card while the row scrolls.
      </p>
    </FocusProvider>
  ),
};

export const MixedBrowse: Story = {
  render: () => (
    <FocusProvider initialFocusKey="mix-film-0">
      <div style={{ display: 'grid', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 7)' }}>
        <Shelf title="Recently added">
          {FILMS.slice(0, 6).map((f, i) => (
            <Card
              key={f.seed}
              focusKey={`mix-film-${i}`}
              title={f.title}
              subtitle={f.subtitle}
              badge={i === 0 ? 'NEW' : undefined}
              artworkSrc={poster(f.seed)}
              style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }}
            />
          ))}
        </Shelf>
        <Shelf title="Continue watching">
          {FILMS.slice(0, 4).map((f, i) => (
            <Card
              key={f.seed}
              focusKey={`mix-ep-${i}`}
              title={f.title}
              subtitle={f.subtitle}
              progress={(i + 1) / 5}
              artworkSrc={poster(f.seed)}
              style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }}
            />
          ))}
        </Shelf>
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        One geometry per shelf. Down/Up moves between rows to the nearest card.
      </p>
    </FocusProvider>
  ),
};

export const EmptyShelf: Story = {
  render: () => (
    <FocusProvider initialFocusKey="empty-start">
      <div style={{ display: 'grid', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 7)' }}>
        <Card focusKey="empty-start" title="Start here" subtitle="Only focusable item" artworkSrc={poster('start')} style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 64)' }} />
        <Shelf title="Your list" emptyLabel="Nothing saved yet. Press OK on any title to add it here." />
      </div>
    </FocusProvider>
  ),
};
