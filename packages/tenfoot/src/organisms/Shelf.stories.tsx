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
const landscape = (seed: string) => `https://picsum.photos/seed/${seed}/640/360`;

const FILMS = [
  { title: 'The Long Voyage', meta: '2024 - Drama', seed: 'voyage' },
  { title: 'Static Bloom', meta: '2023 - Sci-Fi', seed: 'bloom', badge: 'NEW' },
  { title: 'Harbour Lights', meta: '2025 - Romance', seed: 'harbour' },
  { title: 'Iron Meadow', meta: '2022 - Western', seed: 'meadow' },
  { title: 'Paper Moon Diner', meta: '2024 - Comedy', seed: 'diner' },
  { title: 'Glass Orchard', meta: '2023 - Thriller', seed: 'orchard' },
  { title: 'Winter Signal', meta: '2025 - Mystery', seed: 'signal' },
  { title: 'Copper Canyon', meta: '2021 - Adventure', seed: 'canyon' },
];

export const PosterShelf: Story = {
  render: () => (
    <FocusProvider initialFocusKey="shelf-film-0">
      <Shelf title="Because you watched">
        {FILMS.map((f, i) => (
          <Card
            key={f.seed}
            focusKey={`shelf-film-${i}`}
            title={f.title}
            meta={f.meta}
            badge={f.badge}
            artworkSrc={poster(f.seed)}
            style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 40)' }}
          />
        ))}
      </Shelf>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Keep pressing Right: the row scrolls to follow focus and the next card peeks at the edge.
      </p>
    </FocusProvider>
  ),
};

export const AnimatedPosterShelf: Story = {
  render: () => (
    <FocusProvider initialFocusKey="anim-film-0" animateFocus>
      <Shelf title="Because you watched (animated focus)">
        {FILMS.map((f, i) => (
          <Card
            key={f.seed}
            focusKey={`anim-film-${i}`}
            title={f.title}
            meta={f.meta}
            badge={f.badge}
            artworkSrc={poster(f.seed)}
            style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 40)' }}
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
              meta={f.meta}
              badge={i === 0 ? 'NEW' : undefined}
              artworkSrc={poster(f.seed)}
              style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 37.5)' }}
            />
          ))}
        </Shelf>
        <Shelf title="Continue watching">
          {FILMS.slice(0, 4).map((f, i) => (
            <Card
              key={f.seed}
              focusKey={`mix-ep-${i}`}
              ratio="landscape"
              title={f.title}
              meta={`${f.meta} - ${30 + i * 10}m left`}
              progress={(i + 1) / 5}
              artworkSrc={landscape(f.seed)}
              style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 72.5)' }}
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
        <Card focusKey="empty-start" title="Start here" meta="Only focusable item" artworkSrc={poster('start')} style={{ width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 40)' }} />
        <Shelf title="Your list" emptyLabel="Nothing saved yet. Press OK on any title to add it here." />
      </div>
    </FocusProvider>
  ),
};
