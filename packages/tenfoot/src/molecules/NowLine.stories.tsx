import type { Meta, StoryObj } from '@storybook/react-vite';
import { NowLine } from './NowLine.js';

const meta = {
  title: 'Molecules/NowLine',
  component: NowLine,
  args: { leftPct: 50 },
} satisfies Meta<typeof NowLine>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: args => (
    <div className="tf-guide-frame">
      <div className="tf-guide-rows" style={{ minHeight: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 30)' }}>
        <NowLine {...args} />
      </div>
    </div>
  ),
};

export const AtLeft: Story = {
  args: { leftPct: 0 },
  render: Default.render,
};

export const AtRight: Story = {
  args: { leftPct: 100 },
  render: Default.render,
};