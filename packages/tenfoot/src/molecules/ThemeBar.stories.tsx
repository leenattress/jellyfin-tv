import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ThemeBar } from './ThemeBar.js';
import { tenfootTheme, themeStyleVars, type TenfootTheme } from '../tokens.js';

const meta = {
  title: 'Molecules/ThemeBar',
  component: ThemeBar,
  args: {
    theme: tenfootTheme,
    onThemeChange: () => undefined,
  },
} satisfies Meta<typeof ThemeBar>;

export default meta;
type Story = StoryObj<typeof meta>;

function ThemeBarDemo() {
  const [theme, setTheme] = useState<TenfootTheme>(tenfootTheme);
  return (
    <div style={{ ...themeStyleVars(theme), background: 'var(--tf-bg)', padding: '0' }}>
      <ThemeBar theme={theme} onThemeChange={setTheme} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'calc(var(--cadence, 4px) * 4)', padding: 'calc(var(--cadence, 4px) * 2) calc(var(--cadence, 4px) * 4)' }}>
        <span style={{ background: 'var(--tf-accent)', color: 'var(--tf-bg)', padding: 'calc(var(--cadence, 4px) * 2) calc(var(--cadence, 4px) * 4)', borderRadius: 'var(--tf-radius-corner)', fontWeight: 700 }}>
          Primary
        </span>
        <span style={{ background: 'var(--tf-cell)', color: 'var(--tf-text)', padding: 'calc(var(--cadence, 4px) * 2) calc(var(--cadence, 4px) * 4)', borderRadius: 'var(--tf-radius-corner)', fontWeight: 600 }}>
          Surface
        </span>
        <span style={{ background: 'var(--tf-secondary)', color: 'var(--tf-bg)', padding: 'calc(var(--cadence, 4px) * 2) calc(var(--cadence, 4px) * 4)', borderRadius: 'var(--tf-radius-corner)', fontWeight: 700 }}>
          Secondary
        </span>
      </div>
    </div>
  );
}

export const Default: Story = {
  render: () => <ThemeBarDemo />,
  parameters: {
    docs: { description: { story: 'Controlled theme header: choose a preset, primary/secondary colours, font stack, and corner roundedness; preview updates live.' } },
  },
};