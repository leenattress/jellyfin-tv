import type { Meta, StoryObj } from '@storybook/react-vite';
import { SafeArea } from './SafeArea.js';

const meta = {
  title: 'Layout/SafeArea',
  component: SafeArea,
} satisfies Meta<typeof SafeArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <div style={{ background: 'var(--tf-cell)', border: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 0.25) dashed var(--tf-border)', padding: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        Content sits inside the safe-area inset; the dashed box is the safe region,
        deliberately inside the outer margins of the story canvas.
      </div>
    ),
  },
};
