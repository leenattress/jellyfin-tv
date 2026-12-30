import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  tenfootTheme,
  tenfootThemePresets,
  tenfootWarmTheme,
  themeStyleVars,
  type TenfootTheme,
  type TenfootThemePreset,
} from './tokens.js';
import { Button } from './atoms/Button.js';

const meta = {
  title: 'Foundations/Tokens',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const ROLES: Array<keyof TenfootTheme['color']> = [
  'bg', 'panel', 'cell', 'border', 'text', 'muted',
  'accent', 'secondary', 'danger', 'warning', 'success', 'info',
];

function SemanticSwatches({ theme }: { theme: TenfootTheme }) {
  return (
    <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)', flexWrap: 'wrap', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)' }}>
      {ROLES.map(role => {
        const color = theme.color[role];
        return (
          <div key={role} style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 20)',
                height: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 14)',
                background: color,
                borderRadius: 'var(--tf-radius-corner)',
              }}
            />
            <div style={{ color: 'var(--tf-muted)', fontSize: 'var(--tf-font-meta, calc(var(--cadence, var(--tf-cadence, 4px)) * 7))', lineHeight: 1.25, fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 2)' }}>
              <strong style={{ color: 'var(--tf-text)' }}>{role}</strong>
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
  return (
    <div>
      <h3 style={{ color: 'var(--tf-text)', fontFamily: 'var(--tf-font-family)', fontSize: 'var(--tf-font-heading, calc(var(--cadence, var(--tf-cadence, 4px)) * 10))', margin: '0 0 calc(var(--cadence, var(--tf-cadence, 4px)) * 3)' }}>{label}</h3>
      <div style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', fontSize: 'var(--tf-font-heading, calc(var(--cadence, var(--tf-cadence, 4px)) * 10))', fontWeight: 600 }}>Semantic colour tokens</div>
      <div style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', fontSize: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>Semantic colour tokens</div>
      <SemanticSwatches theme={theme} />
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
  render: () => <Swatches theme={tenfootTheme} label="Default theme (Midnight Blue)" />,
};

export const WarmTheme: Story = {
  render: () => <Swatches theme={tenfootWarmTheme} label="Warm Ember (warm-tinted neutrals)" />,
};

function colourCss(theme: TenfootTheme): string {
  const entries = Object.entries(theme.color) as Array<[string, string]>;
  return `:root {\n${entries.map(([name, value]) => `  --tf-${name}: ${value};`).join('\n')}\n}`;
}

function PresetCard({ preset }: { preset: TenfootThemePreset }) {
  const [copied, setCopied] = useState(false);
  const css = colourCss(preset.theme);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <section style={{ marginBottom: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 6)' }}>
      <h3 style={{ color: 'var(--tf-text)', fontSize: 'var(--tf-font-heading, calc(var(--cadence, var(--tf-cadence, 4px)) * 10))', margin: '0 0 calc(var(--cadence, var(--tf-cadence, 4px)) * 3)' }}>{preset.label}</h3>
      <SemanticSwatches theme={preset.theme} />
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3)', flexWrap: 'wrap' }}>
        <pre
          style={{
            margin: 0,
            padding: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)',
            borderRadius: 'var(--tf-radius-corner)',
            background: 'var(--tf-panel)',
            color: 'var(--tf-text)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
            fontSize: 'var(--tf-font-meta, calc(var(--cadence, var(--tf-cadence, 4px)) * 7))',
            lineHeight: 1.4,
            overflowX: 'auto',
            maxWidth: '100%',
          }}
        ><code>{css}</code></pre>
        <Button onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</Button>
      </div>
    </section>
  );
}

export const AllThemePresets: Story = {
  name: 'Example Theme Presets',
  render: () => (
    <div style={{ ...themeStyleVars(tenfootTheme), fontFamily: 'var(--tf-font-family)' }}>
      {tenfootThemePresets.map(preset => (
        <PresetCard key={preset.id} preset={preset} />
      ))}
    </div>
  ),
};