import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GuidePage } from './GuidePage.js';
import type { GuideChannel } from '../epg/types.js';
import type { RailItem } from '../organisms/Rail.js';
import { ThemeBar } from '../molecules/ThemeBar.js';
import { tenfootTheme, themeStyleVars, type TenfootTheme } from '../tokens.js';
import {
  DEMO_CHANNELS,
  DEMO_INITIAL_WINDOW,
  DEMO_NOW,
} from '../epg/demoGuide.js';

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const DEMO_RAIL: RailItem[] = [
  { key: 'home', label: 'Home', icon: <Icon><path d="M3 11.5 12 3l9 8.5" /><path d="M5.5 10v10h13V10" /></Icon> },
  {
    key: 'guide',
    label: 'Guide',
    active: true,
    icon: <Icon><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M8 5v14M16 5v14" /></Icon>,
  },
  { key: 'search', label: 'Search', icon: <Icon><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></Icon> },
  { key: 'settings', label: 'Settings', icon: <Icon><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></Icon> },
];

const meta = {
  title: 'Templates/GuidePage',
  component: GuidePage,
  args: {
    railItems: [],
    channels: [],
    nowMs: DEMO_NOW,
  },
} satisfies Meta<typeof GuidePage>;

export default meta;
type Story = StoryObj<typeof meta>;

function TemplateShell({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<TenfootTheme>(tenfootTheme);
  return (
    <div
      className="tf-root"
      style={{
        ...themeStyleVars(theme),
        background: 'var(--tf-bg)',
        color: 'var(--tf-text)',
      }}
    >
      <ThemeBar theme={theme} onThemeChange={setTheme} />
      {children}
    </div>
  );
}

function GuideChannelDemo({
  channels = DEMO_CHANNELS,
  animateFocus = false,
  showTileTimes = false,
  showFocusedProgramme = true,
  initialFocusKey = 'prog:scifi:scifi-0',
  initialCurrentChannelId = 'scifi',
}: {
  channels?: GuideChannel[];
  animateFocus?: boolean;
  showTileTimes?: boolean;
  showFocusedProgramme?: boolean;
  initialFocusKey?: string;
  initialCurrentChannelId?: string;
}) {
  const [currentChannelId, setCurrentChannelId] = useState(initialCurrentChannelId);
  const [log, setLog] = useState('Focus is time-anchored: up/down keeps the time, left/right steps programmes.');
  return (
    <TemplateShell>
      <div>
        <GuidePage
        railItems={DEMO_RAIL}
        onRailSelect={key => setLog(`Rail: ${key}`)}
        channels={channels}
        nowMs={DEMO_NOW}
        currentChannelId={currentChannelId}
        initialWindowStartMs={DEMO_INITIAL_WINDOW}
        initialFocusKey={initialFocusKey}
        locale="en-GB"
        timeZone="Europe/London"
        animateFocus={animateFocus}
        showTileTimes={showTileTimes}
        showFocusedProgramme={showFocusedProgramme}
        onProgrammeActivate={(programme, channel, phase) => {
          setCurrentChannelId(channel.id);
          setLog(`Tuned ${channel.name}: ${programme.title ?? 'Untitled'} (${phase}).`);
        }}
        onFocusedItemChange={item => {
          if (item?.programme) {
            setLog(
              `Focus ${item.programme.title ?? 'Untitled'} on ${item.channel.name}; ${item.phase}, ${item.state}.`,
            );
          }
        }}
      />
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 4)' }}>
        {log}
      </p>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', fontSize: 'var(--tf-font-meta)', marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 2)' }}>
        Show data from{' '}
        <a href="https://www.tvmaze.com" target="_blank" rel="noreferrer">TVmaze</a>{' '}
        (CC BY-SA 4.0), fetched locally by scripts/fetch-media.mjs into media/. Channel logos from{' '}
        <a href="https://github.com/tv-logo/tv-logos/tree/main/countries/united-kingdom" target="_blank" rel="noreferrer">tv-logo/tv-logos</a>{' '}
        (United Kingdom), stored locally in media/logos/.
      </p>
      </div>
    </TemplateShell>
  );
}

export const FullGuide: Story = {
  render: () => <GuideChannelDemo />,
  parameters: {
    docs: { description: { story: 'Page-level example composing Rail + FocusedProgramme above the reusable Guide EPG grid in one FocusProvider. Activating a programme on another channel retunes the current-channel/playing-show highlight.' } },
  },
};

export const SelectedChannel: Story = {
  render: () => <GuideChannelDemo initialCurrentChannelId="action" initialFocusKey="prog:scifi:scifi-0" />,
  parameters: {
    docs: { description: { story: 'The selected channel is ITV1 while the focus cursor sits on BBC One: ITV1 and its playing show are highlighted independently of focus.' } },
  },
};

export const WithTileTimes: Story = {
  render: () => <GuideChannelDemo showTileTimes />,
  parameters: {
    docs: { description: { story: 'Full guide page with optional start - end labels under each tile title in a lighter weight and slightly smaller type.' } },
  },
};

export const AnimatedFocus: Story = {
  render: () => <GuideChannelDemo animateFocus />,
  parameters: {
    docs: { description: { story: 'Same guide page with the tweened overlay focus ring; window paging still follows the focused programme.' } },
  },
};

export const WithoutFocusedProgramme: Story = {
  render: () => <GuideChannelDemo showFocusedProgramme={false} />,
  parameters: {
    docs: { description: { story: 'Same guide page template without the focused-programme panel: Rail + Guide EPG only, for pages that show details elsewhere.' } },
  },
};

export const EmptyGuide: Story = {
  render: () => (
    <TemplateShell>
      <GuidePage
        railItems={DEMO_RAIL}
        channels={[]}
        nowMs={DEMO_NOW}
        initialWindowStartMs={DEMO_INITIAL_WINDOW}
        initialFocusKey="rail-home"
      />
    </TemplateShell>
  ),
  parameters: {
    docs: { description: { story: 'Empty EPG state with focus falling back to the page rail.' } },
  },
};