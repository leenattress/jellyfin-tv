import type { TenfootTheme } from '../tokens.js';
import { tenfootThemePresets } from '../tokens.js';

export interface ThemeBarProps {
  /** Current theme; primary is `color.accent`, secondary is `color.secondary`. */
  theme: TenfootTheme;
  /** Called whenever a preset is chosen or a colour input changes. */
  onThemeChange: (theme: TenfootTheme) => void;
}

/**
 * ThemeBar (molecule) - a compact header bar for configuring a template's
 * theme in examples: preset selector plus primary/secondary colour inputs.
 * Uses native form controls (Tab works); it is demo/configuration chrome, not
 * part of the TV focus path. Primary maps to `color.accent` and focus ring;
 * secondary maps to `color.secondary` (now-line/live marker).
 */
export function ThemeBar({ theme, onThemeChange }: ThemeBarProps) {
  const activePreset = tenfootThemePresets.find(
    preset =>
      preset.theme.color.accent === theme.color.accent &&
      preset.theme.color.secondary === theme.color.secondary,
  );
  const activeId = activePreset?.id ?? 'custom';

  const updateColor = (key: 'accent' | 'secondary', value: string) => {
    const next: TenfootTheme = {
      ...theme,
      color: { ...theme.color, [key]: value },
      focus: key === 'accent' ? { ...theme.focus, ringColor: value } : theme.focus,
    };
    onThemeChange(next);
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
          value={theme.color.accent}
          onChange={event => updateColor('accent', event.target.value)}
        />
      </label>
      <label className="tf-theme-bar-field">
        <span>Secondary</span>
        <input
          type="color"
          value={theme.color.secondary}
          onChange={event => updateColor('secondary', event.target.value)}
        />
      </label>
      <span className="tf-theme-bar-swatches" aria-hidden="true">
        <span className="tf-theme-bar-swatch" style={{ background: theme.color.accent }} />
        <span className="tf-theme-bar-swatch" style={{ background: theme.color.secondary }} />
      </span>
      <span className="tf-theme-bar-note">
        {activePreset ? activePreset.description : 'Custom primary/secondary colours.'}
      </span>
    </header>
  );
}