import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusProvider } from '../focus/FocusProvider.js';
import { Rail } from './Rail.js';

const meta = {
  title: 'Organisms/Rail',
  component: Rail,
  args: {
    items: [
      { key: 'home', label: 'Home' },
      { key: 'search', label: 'Search' },
      { key: 'library', label: 'Library' },
    ],
  },
} satisfies Meta<typeof Rail>;

export default meta;
type Story = StoryObj<typeof meta>;

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const homeIcon = <Icon><path d="M3 11.5 12 3l9 8.5" /><path d="M5.5 10v10h13V10" /><path d="M9.5 20v-6h5v6" /></Icon>;
const searchIcon = <Icon><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></Icon>;
const libraryIcon = <Icon><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /></Icon>;
const guideIcon = <Icon><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M8 5v14M16 5v14" /></Icon>;
const settingsIcon = <Icon><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /></Icon>;

function RailDemo({ expanded, showDisabled = false }: { expanded?: boolean; showDisabled?: boolean }) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <FocusProvider initialFocusKey="rail-home">
      <div style={{ display: 'flex', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 6)', alignItems: 'flex-start' }}>
        <Rail
          expanded={expanded}
          onSelect={setSelected}
          items={[
            { key: 'home', label: 'Home', icon: homeIcon, active: true },
            { key: 'guide', label: 'Guide', icon: guideIcon },
            { key: 'search', label: 'Search', icon: searchIcon },
            { key: 'library', label: 'Library', icon: libraryIcon },
            { key: 'settings', label: 'Settings', icon: settingsIcon, disabled: showDisabled },
          ]}
        />
        <div style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', paddingTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 2)' }}>
          <div>Selected: {selected ?? 'none'}</div>
          <div style={{ marginTop: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 2)', fontSize: 'var(--tf-font-meta)' }}>
            Arrow Down/Up moves through items. With no fixed expansion, the rail
            expands while focus or hover is inside it.
          </div>
        </div>
      </div>
    </FocusProvider>
  );
}

export const CollapsedAndExpand: Story = {
  render: () => <RailDemo />,
};

export const ExpandedFixed: Story = {
  render: () => <RailDemo expanded />,
};

export const ActiveAndDisabled: Story = {
  render: () => <RailDemo showDisabled />,
  parameters: {
    docs: { description: { story: 'Home carries the active bar and aria-current. Settings is disabled: static, dimmed, and skipped by arrows.' } },
  },
};
