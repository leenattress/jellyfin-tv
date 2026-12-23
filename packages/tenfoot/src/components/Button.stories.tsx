import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button.js';

const meta = {
  title: 'Controls/Button',
  component: Button,
  args: { children: 'Watch now' },
  argTypes: {
    variant: { control: 'select', options: ['default', 'primary'] },
    focused: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Primary: Story = {
  args: { variant: 'primary', children: 'Play' },
};

export const Focused: Story = {
  args: { focused: true, children: 'Focused (forced ring)' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Row: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)', flexWrap: 'wrap' }}>
      <Button>Watch</Button>
      <Button variant="primary">Play</Button>
      <Button focused>More info</Button>
      <Button disabled>Unavailable</Button>
    </div>
  ),
};
