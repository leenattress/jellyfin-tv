import type { Meta, StoryObj } from '@storybook/react-vite';
import { fontStacks, type TenfootFontName } from '../tokens.js';

const meta = {
  title: 'Foundations/Fonts',
  argTypes: {
    family: { control: 'select', options: Object.keys(fontStacks) },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const NAMES: Record<TenfootFontName, string> = {
  inter: 'Inter - TenFoot default',
  roboto: 'Roboto - Android TV native',
  atkinsonHyperlegible: 'Atkinson Hyperlegible - low-vision legibility',
};

function Specimen({ name }: { name: TenfootFontName }) {
  const family = fontStacks[name];
  return (
    <div style={{ fontFamily: family, color: 'var(--tf-text)', display: 'grid', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 2.5)', padding: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 3) 0' }}>
      <div style={{ fontSize: 'var(--tf-font-meta)', color: 'var(--tf-muted)', fontWeight: 700 }}>
        {NAMES[name]} (meta)
      </div>
      <div style={{ fontSize: 'var(--tf-font-title)', fontWeight: 700, lineHeight: 1.1 }}>The Long Voyage</div>
      <div style={{ fontSize: 'var(--tf-font-heading)', fontWeight: 600 }}>Heading - Synopsis and details</div>
      <div style={{ fontSize: 'var(--tf-font-body)', lineHeight: 1.4, maxWidth: '60ch' }}>
        Body - a cartographer charts a coastline that should not exist, and crews keep vanishing
        from her maps. Glyphs to tell apart: I l 1 O 0 rn m cl.
      </div>
      <div style={{ fontSize: 'var(--tf-font-meta)', color: 'var(--tf-muted)', fontVariantNumeric: 'tabular-nums' }}>
        Meta tabular - 11:11 to 11:12 - 1h 42m - 20:00
      </div>
      <div style={{ fontSize: 'var(--tf-font-body)' }}>
        <span style={{ fontWeight: 400 }}>400&nbsp;&nbsp;</span>
        <span style={{ fontWeight: 500 }}>500&nbsp;&nbsp;</span>
        <span style={{ fontWeight: 600 }}>600&nbsp;&nbsp;</span>
        <span style={{ fontWeight: 700 }}>700</span>
      </div>
    </div>
  );
}

export const AllThree: Story = {
  render: () => (
    <div>
      {(Object.keys(fontStacks) as TenfootFontName[]).map(name => (
        <Specimen key={name} name={name} />
      ))}
    </div>
  ),
};

export const InterDefault: Story = {
  render: () => <Specimen name="inter" />,
};

export const Roboto: Story = {
  render: () => <Specimen name="roboto" />,
};

export const AtkinsonHyperlegible: Story = {
  render: () => <Specimen name="atkinsonHyperlegible" />,
  parameters: {
    docs: {
      description: {
        story: 'Only 400/700 exist: the 500/600 samples synthesise. That is the documented trade-off in the Fonts docs page.',
      },
    },
  },
};
