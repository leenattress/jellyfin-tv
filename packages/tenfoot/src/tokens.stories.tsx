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
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)', flexWrap: 'wrap' }}>
        {entries.map(([name, value]) => (
          <div key={name} style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 18)',
                height: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 12)',
                background: value,
                border: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 0.25) solid var(--tf-border)',
                borderRadius: 'var(--tf-radius-corner)',
              }}
            />
            <div style={{ color: 'var(--tf-muted)', fontSize: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 1)' }}>
              {name}
              <br />
              {value}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)', display: 'grid', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 1.5)', fontFamily: 'var(--tf-font-family)' }}>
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
