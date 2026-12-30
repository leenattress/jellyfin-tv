import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusProvider } from '../focus/FocusProvider.js';
import { ProgrammeTile, type ProgrammeTileProps } from './ProgrammeTile.js';

const meta = {
  title: 'Molecules/ProgrammeTile',
  component: ProgrammeTile,
  args: {
    focusKey: 'tile-default',
    title: 'The Expanse',
    state: 'scheduled',
    phase: 'future',
    leftPct: 0,
    widthPct: 100,
  },
} satisfies Meta<typeof ProgrammeTile>;

export default meta;
type Story = StoryObj<typeof meta>;

function Row({
  tiles,
  initialFocusKey,
}: {
  tiles: ProgrammeTileProps[];
  initialFocusKey: string;
}) {
  return (
    <FocusProvider initialFocusKey={initialFocusKey}>
      <div className="tf-guide-frame">
        <div className="tf-guide-track" style={{ minHeight: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 16)' }}>
          {tiles.map(tile => (
            <ProgrammeTile key={tile.focusKey} {...tile} />
          ))}
        </div>
      </div>
    </FocusProvider>
  );
}

export const Default: Story = {
  render: args => <Row tiles={[args]} initialFocusKey={args.focusKey} />,
};

export const Focused: Story = {
  render: () => (
    <Row
      initialFocusKey="tile-focused"
      tiles={[
        {
          focusKey: 'tile-before',
          title: 'Severance',
          phase: 'future',
          leftPct: 0,
          widthPct: 40,
        },
        {
          focusKey: 'tile-focused',
          title: 'Fallout',
          phase: 'now',
          leftPct: 40,
          widthPct: 35,
        },
        {
          focusKey: 'tile-after',
          title: 'Reacher',
          phase: 'future',
          leftPct: 75,
          widthPct: 25,
        },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Initial focus lands on the centre tile: thick token ring and raised stacking, no scale in the dense grid.' } },
  },
};

function StatesDemo() {
  const [log, setLog] = useState('Press OK on a scheduled tile.');
  const tiles: ProgrammeTileProps[] = [
    {
      focusKey: 'state-past',
      title: 'Past film',
      phase: 'past',
      leftPct: 0,
      widthPct: 20,
      onActivate: () => setLog('Past activated: consumer opens details in the default selection model.'),
    },
    {
      focusKey: 'state-now',
      title: 'On now',
      phase: 'now',
      leftPct: 20,
      widthPct: 20,
      onActivate: () => setLog('Current activated: consumer could start playback.'),
    },
    {
      focusKey: 'state-future',
      title: 'Upcoming',
      phase: 'future',
      locked: true,
      leftPct: 40,
      widthPct: 20,
      onActivate: () => setLog('Future locked activated.'),
    },
    {
      focusKey: 'state-repaired',
      title: 'Overlap',
      phase: 'future',
      repaired: true,
      leftPct: 60,
      widthPct: 15,
      onActivate: () => setLog('Repaired overlap activated.'),
    },
    {
      focusKey: 'state-off-air',
      state: 'off-air',
      leftPct: 75,
      widthPct: 10,
    },
    {
      focusKey: 'state-no-data',
      state: 'no-data',
      leftPct: 85,
      widthPct: 15,
    },
  ];
  return (
    <div>
      <Row tiles={tiles} initialFocusKey="state-now" />
      <p style={{ fontFamily: 'var(--tf-font-family)', fontSize: 'var(--tf-font-meta, calc(var(--cadence, 4px) * 7))', color: 'var(--tf-muted)', marginTop: 'calc(var(--cadence, 4px) * 4)' }}>
        {log}
      </p>
    </div>
  );
}

export const States: Story = {
  render: () => <StatesDemo />,
};

export const ShortAndLong: Story = {
  render: () => (
    <Row
      initialFocusKey="tile-short"
      tiles={[
        { focusKey: 'tile-short', title: '8m update', phase: 'future', leftPct: 0, widthPct: 6 },
        { focusKey: 'tile-long', title: 'Three-hour film marathon with a very long title that clips', phase: 'future', leftPct: 6, widthPct: 78 },
        { focusKey: 'tile-edge', title: 'Programme clipped by the window edge', phase: 'future', leftPct: 92, widthPct: 40 },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'A tile keeps its true duration width even when too narrow to label, and stays inside its slot; identity moves to the focused-programme surface.' } },
  },
};

export const Playing: Story = {
  render: () => (
    <Row
      initialFocusKey="tile-playing-other"
      tiles={[
        {
          focusKey: 'tile-playing-now',
          title: 'Fallout',
          phase: 'now',
          playing: true,
          leftPct: 0,
          widthPct: 60,
          timeLabel: '20:00 - 21:30',
        },
        {
          focusKey: 'tile-playing-other',
          title: 'The Boys',
          phase: 'now',
          leftPct: 60,
          widthPct: 40,
        },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Currently playing programme on the selected channel fills with the primary accent and opposite text; the focus cursor can be on another tile.' } },
  },
};

export const PlayingFocused: Story = {
  render: () => (
    <Row
      initialFocusKey="tile-playing-focused"
      tiles={[
        {
          focusKey: 'tile-playing-focused',
          title: 'Fallout',
          phase: 'now',
          playing: true,
          leftPct: 0,
          widthPct: 60,
          timeLabel: '20:00 - 21:30',
        },
        {
          focusKey: 'tile-playing-next',
          title: 'The Boys',
          phase: 'future',
          leftPct: 60,
          widthPct: 40,
        },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Focused playing tile keeps its primary fill; the focus ring switches to the opposite background colour so it stays visible inside the accent area (docs/02).' } },
  },
};

export const WithTimeLabel: Story = {
  render: () => (
    <Row
      initialFocusKey="tile-time-now"
      tiles={[
        {
          focusKey: 'tile-time-past',
          title: 'Severance',
          phase: 'past',
          leftPct: 0,
          widthPct: 30,
          timeLabel: '19:00 - 20:00',
        },
        {
          focusKey: 'tile-time-now',
          title: 'Fallout',
          phase: 'now',
          leftPct: 30,
          widthPct: 40,
          timeLabel: '20:00 - 21:30',
        },
        {
          focusKey: 'tile-time-future',
          title: 'Reacher',
          phase: 'future',
          leftPct: 70,
          widthPct: 30,
          timeLabel: '21:30 - 22:00',
        },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Optional start - end line under the title in a lighter weight (3SS case-study pattern).' } },
  },
};

export const MissingTitle: Story = {
  render: () => (
    <Row
      initialFocusKey="tile-untitled"
      tiles={[
        { focusKey: 'tile-untitled', state: 'scheduled', phase: 'future', leftPct: 0, widthPct: 50 },
        { focusKey: 'tile-gap', state: 'off-air', leftPct: 50, widthPct: 50 },
      ]}
    />
  ),
};