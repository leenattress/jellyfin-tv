import type { Meta, StoryObj } from '@storybook/react-vite';
import { tenfootTheme, tenfootWarmTheme, type TenfootTheme } from './tokens.js';

const meta = {
  title: 'Foundations/Tokens',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Swatches({ theme, label }: { theme: TenfootTheme; label: string }) {
  const entries = Object.entries(theme.color) as Array<[string, string]>;
  return (
    <div>
      <h3 style={{ color: 'var(--tf-text)', fontFamily: 'var(--tf-font-family)' }}>{label}</h3>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {entries.map(([name, value]) => (
          <div key={name} style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 72,
                height: 48,
                background: value,
                border: '1px solid var(--tf-border)',
                borderRadius: 6,
              }}
            />
            <div style={{ color: 'var(--tf-muted)', fontSize: 12, fontFamily: 'var(--tf-font-family)', marginTop: 4 }}>
              {name}
              <br />
              {value}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16, display: 'grid', gap: 6, fontFamily: 'var(--tf-font-family)' }}>
        <div style={{ fontSize: theme.type.title, color: theme.color.text }}>Title - focus must be unmissable</div>
        <div style={{ fontSize: theme.type.heading, color: theme.color.text }}>Heading</div>
        <div style={{ fontSize: theme.type.body, color: theme.color.text }}>Body text at the platform floor.</div>
        <div style={{ fontSize: theme.type.meta, color: theme.color.muted }}>Meta text - still at floor size, never below.</div>
      </div>
    </div>
  );
}

export const DefaultTheme: Story = {
  render: () => <Swatches theme={tenfootTheme} label="Default theme" />,
};

export const WarmTheme: Story = {
  render: () => <Swatches theme={tenfootWarmTheme} label="Warm theme (token-only change)" />,
};
