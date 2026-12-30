import type { Meta, StoryObj } from '@storybook/react-vite';
import { TimeRuler, type TimeRulerSlot } from './TimeRuler.js';

const meta = {
  title: 'Molecules/TimeRuler',
  component: TimeRuler,
  args: { slots: [] },
} satisfies Meta<typeof TimeRuler>;

export default meta;
type Story = StoryObj<typeof meta>;

const HOUR = 60 * 60 * 1000;
const BASE = Date.UTC(2026, 11, 30, 20, 0);

function slots(count: number, stepMs: number, formatter: (ms: number) => string, windowMs: number): TimeRulerSlot[] {
  return Array.from({ length: count }, (_, i) => {
    const ms = BASE + i * stepMs;
    return { ms, label: formatter(ms), leftPct: ((ms - BASE) / windowMs) * 100 };
  });
}

export const ThirtyMinuteSlots: Story = {
  render: () => (
    <div className="tf-guide-frame">
      <div className="tf-guide-head">
        <div className="tf-guide-channel-head">Channels</div>
        <TimeRuler slots={slots(6, 30 * 60 * 1000, ms => new Date(ms).toISOString().slice(11, 16), 3 * HOUR)} />
      </div>
    </div>
  ),
};

export const FoldSlots: Story = {
  render: () => (
    <div className="tf-guide-frame">
      <div className="tf-guide-head">
        <div className="tf-guide-channel-head">Channels</div>
        <TimeRuler
          slots={[
            { ms: BASE, label: '1:00 AM EDT', leftPct: 0 },
            { ms: BASE + 30 * 60 * 1000, label: '1:30 AM EDT', leftPct: 25 },
            { ms: BASE + 60 * 60 * 1000, label: '1:00 AM EST', leftPct: 50 },
            { ms: BASE + 90 * 60 * 1000, label: '1:30 AM EST', leftPct: 75 },
          ]}
        />
      </div>
    </div>
  ),
  parameters: {
    docs: { description: { story: 'Fall-back fold slots keep distinct zone suffixes so repeated local times are identifiable (docs/14).' } },
  },
};