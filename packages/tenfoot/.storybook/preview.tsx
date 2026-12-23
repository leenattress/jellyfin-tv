import type { Preview } from '@storybook/react-vite';
import { create as createTheme } from 'storybook/theming/create';
import './fonts.css';
import '../src/tenfoot.css';
import { themeStyleVars, tenfootTheme, fontStacks } from '../src/tokens.js';

const preview: Preview = {
  parameters: {
    docs: {
      theme: createTheme({
        fontFamily: fontStacks.inter,
      }),
    },
    layout: 'fullscreen',
    backgrounds: {
      default: 'tenfoot-bg',
      values: [{ name: 'tenfoot-bg', value: '#0b0e13' }],
    },
  },
  decorators: [
    (Story) => (
      <div className="tf-root" style={{ ...themeStyleVars(tenfootTheme), background: 'var(--tf-bg)', minHeight: '100vh', padding: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 6)' }}>
        <Story />
      </div>
    ),
  ],
};

export default preview;
