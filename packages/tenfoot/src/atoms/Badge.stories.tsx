import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge.js';

const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  args: { children: 'NEW', tone: 'accent', variant: 'solid' },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NeutralSoft: Story = {
  args: { tone: 'neutral', variant: 'soft', children: '1h 42m' },
};

export const NeutralOutlined: Story = {
  args: { tone: 'neutral', variant: 'outlined', children: '2024' },
};

export const WarningOutlined: Story = {
  args: { tone: 'warning', variant: 'outlined', children: 'Schedule overlap trimmed' },
};

export const Small: Story = {
  args: { size: 'sm', children: 'NEW' },
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'calc(var(--cadence, 4px) * 2)' }}>
      <Badge tone="accent" variant="solid">NEW</Badge>
      <Badge tone="accent" variant="solid" size="sm">NEW</Badge>
      <Badge tone="neutral" variant="outlined">2024</Badge>
      <Badge tone="neutral" variant="soft">1h 42m</Badge>
      <Badge tone="warning" variant="outlined">Locked</Badge>
    </div>
  ),
};