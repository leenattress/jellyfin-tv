import type { TenfootTheme, TenfootFontName, TenfootPalette } from '../tokens.js';
import { fontStacks, resolveThemeColor, tenfootThemePresets } from '../tokens.js';

export interface ThemeBarProps {
  /** Current theme; primary is `color.accent`, secondary is `color.secondary`. */
  theme: TenfootTheme;
  /** Called whenever a preset or any theme control changes. */
  onThemeChange: (theme: TenfootTheme) => void;
}

const FONT_OPTIONS: Array<{ key: TenfootFontName; label: string }> = [
  { key: 'inter', label: 'Inter' },
  { key: 'roboto', label: 'Roboto' },
  { key: 'atkinsonHyperlegible', label: 'Atkinson Hyperlegible' },
];

function cornerMultiplier(corner: string): number {
  const match = corner.match(/\*\s*([0-9.]+)/);
  return match ? Number(match[1]) : 1;
}

/**
 * ThemeBar (molecule) - a compact header bar for configuring a template's
 * theme in examples: preset selector, primary/secondary colour inputs, one
 * of the three system font stacks, and corner-roundedness multiplier.
 * Uses native form controls (Tab works); it is demo/configuration chrome, not
 * part of the TV focus path. Primary maps to `color.accent` and focus ring;
 * secondary maps to `color.secondary` (now-line/live marker).
 */
function sameColors(a: TenfootTheme, b: TenfootTheme): boolean {
  const paletteKeys = Object.keys(a.palette) as Array<keyof TenfootPalette>;
  if (!paletteKeys.every(key => a.palette[key] === b.palette[key])) return false;
  const roleKeys = Object.keys(a.color) as Array<keyof TenfootTheme['color']>;
  return roleKeys.every(key => a.color[key] === b.color[key]);
}

export function ThemeBar({ theme, onThemeChange }: ThemeBarProps) {
  const activePreset = tenfootThemePresets.find(preset => sameColors(preset.theme, theme));
  const activeId = activePreset?.id ?? 'custom';

  const activeFont = FONT_OPTIONS.find(option => fontStacks[option.key] === theme.font.family)?.key;
  const corner = cornerMultiplier(theme.radius.corner);

  const updateColor = (key: 'accent' | 'secondary', value: string) => {
    const paletteKey = theme.color[key];
    const next: TenfootTheme = {
      ...theme,
      palette: { ...theme.palette, [paletteKey]: value },
    };
    onThemeChange(next);
  };

  const updateFont = (key: TenfootFontName) => {
    onThemeChange({
      ...theme,
      font: { ...theme.font, family: fontStacks[key] },
    });
  };

  const updateCorner = (value: number) => {
    const cornerExpression = theme.radius.corner.includes('*')
      ? theme.radius.corner.replace(/\*\s*[0-9.]+/, `* ${value}`)
      : `calc(var(--cadence, var(--tf-cadence, 4px)) * ${value})`;
    onThemeChange({
      ...theme,
      radius: { ...theme.radius, corner: cornerExpression },
    });
  };

  return (
    <header className="tf-theme-bar" aria-label="Theme configuration">
      <span className="tf-theme-bar-title">Theme</span>
      <label className="tf-theme-bar-field">
        <span>Preset</span>
        <select
          value={activeId}
          onChange={event => {
            const preset = tenfootThemePresets.find(p => p.id === event.target.value);
            if (preset) onThemeChange(preset.theme);
          }}
        >
          {tenfootThemePresets.map(preset => (
            <option key={preset.id} value={preset.id}>{preset.label}</option>
          ))}
          <option value="custom">Custom</option>
        </select>
      </label>
      <label className="tf-theme-bar-field">
        <span>Primary</span>
        <input
          type="color"
          value={resolveThemeColor(theme, 'accent')}
          onChange={event => updateColor('accent', event.target.value)}
        />
      </label>
      <label className="tf-theme-bar-field">
        <span>Secondary</span>
        <input
          type="color"
          value={resolveThemeColor(theme, 'secondary')}
          onChange={event => updateColor('secondary', event.target.value)}
        />
      </label>
      <label className="tf-theme-bar-field">
        <span>Font</span>
        <select
          value={activeFont ?? 'custom'}
          onChange={event => {
            const key = event.target.value as TenfootFontName;
            if (fontStacks[key]) updateFont(key);
          }}
        >
          {!activeFont && <option value="custom">Custom</option>}
          {FONT_OPTIONS.map(option => (
            <option key={option.key} value={option.key}>{option.label}</option>
          ))}
        </select>
      </label>
      <label className="tf-theme-bar-field">
        <span>Corners</span>
        <input
          type="range"
          min={0}
          max={4}
          step={0.5}
          value={corner}
          onChange={event => updateCorner(Number(event.target.value))}
        />
        <span className="tf-theme-bar-value">{corner}x</span>
      </label>
      <span className="tf-theme-bar-swatches" aria-hidden="true">
        <span className="tf-theme-bar-swatch" style={{ background: resolveThemeColor(theme, 'accent') }} />
        <span className="tf-theme-bar-swatch" style={{ background: resolveThemeColor(theme, 'secondary') }} />
      </span>
    </header>
  );
}