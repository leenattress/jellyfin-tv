import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  tenfootTheme,
  tenfootThemePresets,
  tenfootWarmTheme,
  resolveThemeColor,
  themeStyleVars,
  type TenfootColorRole,
  type TenfootTheme,
} from './tokens.js';

const meta = {
  title: 'Foundations/Tokens',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const ROLES: TenfootColorRole[] = [
  'bg', 'panel', 'cell', 'border', 'text', 'muted',
  'accent', 'secondary', 'danger', 'warning', 'success', 'info',
];

function SemanticSwatches({ theme }: { theme: TenfootTheme }) {
  return (
    <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)', flexWrap: 'wrap', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)' }}>
      {ROLES.map(role => {
        const color = resolveThemeColor(theme, role);
        return (
          <div key={role} style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 14)',
                height: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 10)',
                background: color,
                borderRadius: 'var(--tf-radius-corner)',
              }}
            />
            <div style={{ color: 'var(--tf-muted)', fontSize: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 1)' }}>
              {role}
              <br />
              {theme.color[role]}
              <br />
              {color}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Swatches({ theme, label }: { theme: TenfootTheme; label: string }) {
  const paletteEntries = Object.entries(theme.palette);
  return (
    <div>
      <h3 style={{ color: 'var(--tf-text)', fontFamily: 'var(--tf-font-family)' }}>{label}</h3>
      <div style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', fontSize: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>Palette</div>
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)', flexWrap: 'wrap', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 2)' }}>
        {paletteEntries.map(([name, value]) => (
          <div key={name} style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 14)',
                height: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 10)',
                background: value,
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
      <div style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', fontSize: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>Semantic roles (chosen palette colours)</div>
      <SemanticSwatches theme={theme} />
      <div style={{ marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)', display: 'grid', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 1.5)', fontFamily: 'var(--tf-font-family)' }}>
        <div style={{ fontSize: theme.type.title, color: resolveThemeColor(theme, 'text') }}>Title - focus must be unmissable</div>
        <div style={{ fontSize: theme.type.heading, color: resolveThemeColor(theme, 'text') }}>Heading</div>
        <div style={{ fontSize: theme.type.body, color: resolveThemeColor(theme, 'text') }}>Body text at the platform floor.</div>
        <div style={{ fontSize: theme.type.meta, color: resolveThemeColor(theme, 'muted') }}>Meta text - still at floor size, never below.</div>
      </div>
    </div>
  );
}

export const DefaultTheme: Story = {
  render: () => <Swatches theme={tenfootTheme} label="Default theme (Midnight Blue)" />,
};

export const WarmTheme: Story = {
  render: () => <Swatches theme={tenfootWarmTheme} label="Warm Ember (palette + semantic remapping)" />,
};

export const AllThemePresets: Story = {
  render: () => (
    <div style={{ ...themeStyleVars(tenfootTheme), fontFamily: 'var(--tf-font-family)' }}>
      {tenfootThemePresets.map(preset => (
        <section key={preset.id} style={{ marginBottom: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 5)' }}>
          <h3 style={{ color: 'var(--tf-text)', margin: '0 0 calc(var(--cadence, var(--tf-cadence, 4px)) * 2)' }}>{preset.label}</h3>
          <SemanticSwatches theme={preset.theme} />
        </section>
      ))}
    </div>
  ),
};