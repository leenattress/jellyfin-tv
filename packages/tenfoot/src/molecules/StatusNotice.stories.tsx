import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusNotice } from './StatusNotice.js';

const meta = {
  title: 'Molecules/StatusNotice',
  component: StatusNotice,
  args: { kind: 'neutral', children: 'Schedule data may be out of date.' },
} satisfies Meta<typeof StatusNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};

export const Loading: Story = {
  args: { kind: 'loading', children: 'Loading guide data...' },
};

export const Stale: Story = {
  args: { kind: 'stale', children: 'Schedule data may be out of date.' },
};