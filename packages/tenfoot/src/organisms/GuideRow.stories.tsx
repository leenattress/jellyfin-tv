import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusProvider } from '../focus/FocusProvider.js';
import { GuideRow } from './GuideRow.js';
import type { GuideChannel } from '../epg/types.js';

const meta = {
  title: 'Organisms/GuideRow',
  component: GuideRow,
  args: {
    channel: { id: 'scifi', number: 1, name: 'Sci-Fi', programmes: [] },
    tiles: [],
  },
} satisfies Meta<typeof GuideRow>;

export default meta;
type Story = StoryObj<typeof meta>;

const CHANNEL: GuideChannel = { id: 'scifi', number: 1, name: 'Sci-Fi', programmes: [] };

export const Default: Story = {
  render: () => (
    <FocusProvider initialFocusKey="row-now">
      <div className="tf-guide-frame">
        <GuideRow
          channel={CHANNEL}
          tiles={[
            { focusKey: 'row-past', title: 'Past film', phase: 'past', leftPct: 0, widthPct: 20 },
            { focusKey: 'row-now', title: 'Severance', phase: 'now', leftPct: 20, widthPct: 40 },
            { focusKey: 'row-short', title: '8m update', phase: 'future', leftPct: 60, widthPct: 8 },
            { focusKey: 'row-repaired', title: 'Overlap', phase: 'future', locked: true, repaired: true, leftPct: 68, widthPct: 20 },
            { focusKey: 'row-off-air', state: 'off-air', leftPct: 88, widthPct: 12 },
          ]}
        />
      </div>
    </FocusProvider>
  ),
};

export const NoDataChannel: Story = {
  render: () => (
    <FocusProvider initialFocusKey="row-nodata">
      <div className="tf-guide-frame">
        <GuideRow
          channel={{ id: 'no-epg', number: 6, name: 'No EPG', programmes: [], scheduleState: 'no-data' }}
          tiles={[
            { focusKey: 'row-nodata', state: 'no-data', leftPct: 0, widthPct: 100 },
          ]}
        />
      </div>
    </FocusProvider>
  ),
};