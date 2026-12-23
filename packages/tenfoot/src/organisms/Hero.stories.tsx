import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusProvider } from '../focus/FocusProvider.js';
import { Focusable } from '../focus/Focusable.js';
import { Hero } from './Hero.js';

const meta = {
  title: 'Organisms/Hero',
  component: Hero,
  args: {
    title: 'The Long Voyage',
    meta: ['2024', 'Drama', '2h 08m'],
    description: 'A cartographer charts a coastline that should not exist, and crews keep vanishing from her maps.',
  },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

const backdrop = 'https://picsum.photos/seed/hero-voyage/1600/900';

function HeroActions({ onAction }: { onAction?: (msg: string) => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const fire = (m: string) => { setMsg(m); onAction?.(m); };
  return (
    <>
      <Focusable
        focusKey="hero-play"
        className="tf-button tf-focusable"
        data-variant="primary"
        neighbours={{ right: 'hero-more' }}
        onActivate={() => fire('Play activated')}
      >
        Play
      </Focusable>
      <Focusable
        focusKey="hero-more"
        className="tf-button tf-focusable"
        neighbours={{ left: 'hero-play' }}
        onActivate={() => fire('More info activated')}
      >
        More info
      </Focusable>
      {msg && (
        <span role="status" style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', alignSelf: 'center' }}>
          {msg}
        </span>
      )}
    </>
  );
}

export const WithActions: Story = {
  render: () => (
    <FocusProvider initialFocusKey="hero-play">
      <Hero
        title="The Long Voyage"
        meta={['2024', 'Drama', '2h 08m', 'PG-13']}
        description="A cartographer charts a coastline that should not exist, and crews keep vanishing from her maps."
        badge="NEW"
        artworkSrc={backdrop}
        actions={<HeroActions />}
      />
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Left/Right moves between Play and More info. Artwork bleeds edge to edge; text and actions stay inside the safe insets.
      </p>
    </FocusProvider>
  ),
};

export const CarouselDots: Story = {
  render: () => (
    <FocusProvider initialFocusKey="hero-play">
      <Hero
        title="Static Bloom"
        meta={['2025', 'Sci-Fi']}
        description="Gardeners on a generation ship grow a flower that broadcasts instead of blooming."
        artworkSrc="https://picsum.photos/seed/hero-bloom/1600/900"
        actions={<HeroActions />}
        pages={4}
        activePage={2}
      />
    </FocusProvider>
  ),
};

export const NoArtworkFallback: Story = {
  render: () => (
    <FocusProvider initialFocusKey="hero-play">
      <Hero
        title="Harbour Lights"
        meta={['2023', 'Romance']}
        description="No backdrop in the metadata: the hero degrades to a designed panel, never a broken image."
        actions={<HeroActions />}
      />
    </FocusProvider>
  ),
};
