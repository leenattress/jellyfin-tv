import type { Preview } from '@storybook/react-vite';
import { create as createTheme } from 'storybook/theming/create';
import { MINIMAL_VIEWPORTS } from 'storybook/viewport';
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
    // TV viewports (16:9), additive on top of Storybook's minimal set
    // (specifying options replaces it, so spread MINIMAL_VIEWPORTS to
    // keep mobile/tablet/desktop and the responsive default intact).
    // tv1080p is fluid: width fills the preview pane, height follows
    // 16:9 via container query units (preview wrapper is made a
    // container in manager-head.html). 720p/4K stay exact-size stages.
    viewport: {
      options: {
        ...MINIMAL_VIEWPORTS,
        tv720p: {
          name: 'TV 720p (1280x720)',
          styles: { width: '1280px', height: '720px' },
        },
        tv1080p: {
          name: 'TV 1080p (fit 16:9)',
          styles: { width: '100%', height: 'calc(100cqw * 0.5625)' },
        },
        tv4k: {
          name: 'TV 4K (3840x2160)',
          styles: { width: '3840px', height: '2160px' },
        },
      },
    },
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
