import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusProvider } from '../focus/FocusProvider.js';
import { Guide } from './Guide.js';
import type { GuideChannel } from '../epg/types.js';
import {
  DAY_START,
  DEMO_CHANNELS,
  DEMO_HOUR,
  DEMO_INITIAL_WINDOW,
  DEMO_MINUTE,
  DEMO_NOW,
  DST_CHANNEL,
  DST_NOW,
  DST_WINDOW,
  logoFor,
  posterFor,
} from '../epg/demoGuide.js';

const meta = {
  title: 'Organisms/Guide',
  component: Guide,
  args: {
    channels: [],
    nowMs: DEMO_NOW,
  },
} satisfies Meta<typeof Guide>;

export default meta;
type Story = StoryObj<typeof meta>;

function GuideSurface({
  channels = DEMO_CHANNELS,
  animateFocus = false,
  loading = false,
  stale = false,
  autoFollowNow = true,
  showTileTimes = false,
  currentChannelId,
  initialFocusKey = 'prog:scifi:scifi-0',
}: {
  channels?: GuideChannel[];
  animateFocus?: boolean;
  loading?: boolean;
  stale?: boolean;
  autoFollowNow?: boolean;
  showTileTimes?: boolean;
  currentChannelId?: string;
  initialFocusKey?: string;
}) {
  return (
    <FocusProvider initialFocusKey={initialFocusKey} animateFocus={animateFocus}>
      <Guide
        channels={channels}
        nowMs={DEMO_NOW}
        currentChannelId={currentChannelId}
        initialWindowStartMs={DEMO_INITIAL_WINDOW}
        locale="en-GB"
        timeZone="Europe/London"
        loading={loading}
        stale={stale}
        autoFollowNow={autoFollowNow}
        showTileTimes={showTileTimes}
        onProgrammeActivate={() => undefined}
      />
    </FocusProvider>
  );
}

export const Default: Story = {
  render: () => <GuideSurface />,
  parameters: {
    docs: { description: { story: 'Reusable EPG grid alone: toolbar/date, time ruler, channel column, programme rows, and now line. No rail or focused-programme panel is baked in.' } },
  },
};

export const CurrentChannel: Story = {
  render: () => <GuideSurface currentChannelId="scifi" initialFocusKey="prog:action:action-1" />,
  parameters: {
    docs: { description: { story: 'The selected channel (BBC One) and its currently playing show are highlighted with primary fill and opposite text; the focus cursor sits independently on ITV1.' } },
  },
};

export const WithTileTimes: Story = {
  render: () => <GuideSurface showTileTimes />,
  parameters: {
    docs: { description: { story: 'Optional per-tile start - end line below the title in a lighter weight (3SS case-study pattern), with taller rows to preserve legibility.' } },
  },
};

export const AnimatedFocus: Story = {
  render: () => <GuideSurface animateFocus />,
  parameters: {
    docs: { description: { story: 'Same EPG organism with the tweened focus ring on the consumer-owned FocusProvider; window paging still follows the focused programme.' } },
  },
};

function AutoFollowDemo() {
  const [nowMs, setNowMs] = useState(DAY_START + 4 * DEMO_HOUR + 20 * DEMO_MINUTE);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setNowMs(DAY_START + 4 * DEMO_HOUR + 30 * DEMO_MINUTE);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <FocusProvider initialFocusKey="prog:scifi:scifi-3">
      <Guide
        channels={DEMO_CHANNELS}
        nowMs={nowMs}
        initialWindowStartMs={DEMO_INITIAL_WINDOW}
        locale="en-GB"
        timeZone="Europe/London"
        autoFollowNow
        onProgrammeActivate={() => undefined}
      />
    </FocusProvider>
  );
}

export const AutoFollowNow: Story = {
  render: () => <AutoFollowDemo />,
  parameters: {
    docs: { description: { story: 'When now crosses the right-edge threshold, the window pages forward and focus moves to the programme airing at now on the same channel.' } },
  },
};

export const LoadingAndStale: Story = {
  render: () => <GuideSurface loading stale />,
  parameters: {
    docs: { description: { story: 'Visible loading and stale notices while bounded schedule data refreshes, instead of silently showing old or off-air grids.' } },
  },
};

export const NoDataAndGaps: Story = {
  render: () => (
    <GuideSurface
      initialFocusKey="no-data:empty"
      channels={[
        {
          id: 'empty',
          number: 1,
          name: 'No EPG',
          programmes: [],
          scheduleState: 'no-data',
        },
        {
          id: 'gap-row',
          number: 2,
          name: '4Seven',
          logoUrl: logoFor('4-seven-uk.png'),
          programmes: [
            {
              id: 'gap-only',
              title: 'Late Bulletin',
              startMs: DAY_START + 3 * DEMO_HOUR,
              endMs: DAY_START + 3 * DEMO_HOUR + 30 * DEMO_MINUTE,
            },
          ],
        },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Missing source data (hatched, labelled no data) stays distinct from scheduled dead air (hollow off-air tiles) on both sides of a lone programme.' } },
  },
};

export const OverlappingSchedule: Story = {
  render: () => (
    <GuideSurface
      initialFocusKey="prog:overlap:overlap-1"
      channels={[
        {
          id: 'overlap',
          number: 1,
          name: 'Overlap Demo',
          programmes: [
            {
              id: 'overlap-0',
              title: 'First Programme',
              startMs: DAY_START + 2 * DEMO_HOUR,
              endMs: DAY_START + 3 * DEMO_HOUR,
              description: 'Runs 20:00 to 21:00.',
              artworkSrc: posterFor(44933),
            },
            {
              id: 'overlap-1',
              title: 'Contradictory Overlap',
              startMs: DAY_START + 2 * DEMO_HOUR + 30 * DEMO_MINUTE,
              endMs: DAY_START + 4 * DEMO_HOUR,
              description: 'Listed as starting at 20:30 while the previous programme ends at 21:00.',
              artworkSrc: posterFor(49041),
            },
          ],
        },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Contradictory overlapping listings are trimmed so tracks stay contiguous; the tile and tile label carry the repaired state.' } },
  },
};

export const DstFallBack: Story = {
  render: () => (
    <FocusProvider initialFocusKey="prog:dst:dst-0">
      <Guide
        channels={[DST_CHANNEL]}
        nowMs={DST_NOW}
        initialWindowStartMs={DST_WINDOW}
        locale="en-US"
        timeZone="America/New_York"
        autoFollowNow={false}
      />
    </FocusProvider>
  ),
  parameters: {
    docs: { description: { story: 'Fall-back night in America/New_York: repeated 01:00 and 01:30 slots carry their zone suffix so the fold hour is distinguishable.' } },
  },
};

