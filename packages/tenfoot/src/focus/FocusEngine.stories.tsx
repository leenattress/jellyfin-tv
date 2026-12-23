import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusProvider } from './FocusProvider.js';
import { Focusable } from './Focusable.js';
import { FocusZone } from './FocusZone.js';

const meta = {
  title: 'Focus/Engine',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const cardStyle: React.CSSProperties = {
  width: 160,
  height: 96,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'var(--tf-cell)',
  border: '1px solid var(--tf-border)',
  borderRadius: 'var(--tf-radius-card)',
  color: 'var(--tf-text)',
  fontFamily: 'var(--tf-font-family)',
  fontSize: 'var(--tf-font-body)',
  cursor: 'pointer',
  userSelect: 'none',
};

function GridDemo() {
  const [activated, setActivated] = useState<string | null>(null);
  return (
    <FocusProvider initialFocusKey="card-0">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 160px)', gap: 12 }}>
        {Array.from({ length: 9 }, (_, i) => (
          <Focusable
            key={i}
            focusKey={`card-${i}`}
            className="tf-focusable"
            style={cardStyle}
            onActivate={() => setActivated(`card-${i}`)}
          >
            Card {i + 1}
          </Focusable>
        ))}
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 16 }}>
        Arrow keys move focus · Enter/Space activates · Last activated: {activated ?? 'none'}
      </p>
    </FocusProvider>
  );
}

export const CardGrid: Story = {
  render: () => <GridDemo />,
};

function AnimatedGridDemo() {
  return (
    <FocusProvider initialFocusKey="anim-card-0" animateFocus>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 160px)', gap: 12 }}>
        {Array.from({ length: 9 }, (_, i) => (
          <Focusable key={i} focusKey={`anim-card-${i}`} className="tf-focusable" style={cardStyle}>
            Card {i + 1}
          </Focusable>
        ))}
      </div>
      <p style={{ color: 'var(--tf-muted)', fontFamily: 'var(--tf-font-family)', marginTop: 16 }}>
        Same grid, one tweened ring: arrows move focus and the ring travels between rects.
      </p>
    </FocusProvider>
  );
}

export const AnimatedFocus: Story = {
  render: () => <AnimatedGridDemo />,
};

function ModalDemo() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const note = (msg: string) => setLog(prev => [...prev.slice(-3), msg]);

  return (
    <FocusProvider initialFocusKey="open-btn">
      <div style={{ display: 'grid', gap: 12, fontFamily: 'var(--tf-font-family)', color: 'var(--tf-text)' }}>
        <Focusable
          focusKey="open-btn"
          className="tf-focusable"
          style={{ ...cardStyle, width: 220 }}
          onActivate={() => { setOpen(true); note('opened'); }}
        >
          Open panel
        </Focusable>
        <Focusable
          focusKey="behind-btn"
          className="tf-focusable"
          style={{ ...cardStyle, width: 220 }}
          onActivate={() => note('behind activated (should not happen while modal open)')}
        >
          Behind modal
        </Focusable>
        {open && (
          <FocusZone id="modal">
            <div
              style={{
                border: '1px solid var(--tf-accent)',
                borderRadius: 'var(--tf-radius-panel)',
                padding: 16,
                display: 'grid',
                gap: 12,
                background: 'var(--tf-panel)',
                maxWidth: 360,
              }}
            >
              <div>Modal panel - arrows are trapped here</div>
              <Focusable
                focusKey="modal-first"
                className="tf-focusable"
                style={cardStyle}
                onActivate={() => note('first action')}
              >
                First action
              </Focusable>
              <Focusable
                focusKey="modal-close"
                className="tf-focusable"
                style={cardStyle}
                onActivate={() => { setOpen(false); note('closed (focus restored)'); }}
              >
                Close panel
              </Focusable>
            </div>
          </FocusZone>
        )}
        <div style={{ color: 'var(--tf-muted)', fontSize: 'var(--tf-font-meta)' }}>
          {log.length ? log.join(' · ') : 'Open the panel, try arrows - focus stays inside; closing restores Open panel.'}
        </div>
      </div>
    </FocusProvider>
  );
}

export const ModalTrapAndRestore: Story = {
  render: () => <ModalDemo />,
};
