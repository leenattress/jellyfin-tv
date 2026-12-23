import type { Preview } from '@storybook/react-vite';
import './fonts.css';
import '../src/tenfoot.css';
import { themeStyleVars, tenfootTheme } from '../src/tokens.js';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    backgrounds: {
      default: 'tenfoot-bg',
      values: [{ name: 'tenfoot-bg', value: '#0b0e13' }],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ ...themeStyleVars(tenfootTheme), background: 'var(--tf-bg)', minHeight: '100vh', padding: 24 }}>
        <Story />
      </div>
    ),
  ],
};

export default preview;
