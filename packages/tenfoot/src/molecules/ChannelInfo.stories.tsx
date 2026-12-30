import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChannelInfo, type ChannelInfoProps } from './ChannelInfo.js';
import wideLogo from '../../media/logos/bbc-one-uk.png';
import tallLogo from '../../media/logos/channel-4-uk.png';
import squareLogo from '../../media/logos/sky-atlantic-icon-uk.png';
import film4Logo from '../../media/logos/film-4-uk.png';
import newsLogo from '../../media/logos/bbc-news-uk.png';

const meta = {
  title: 'Molecules/ChannelInfo',
  component: ChannelInfo,
  args: { number: 1, name: 'Sci-Fi' },
} satisfies Meta<typeof ChannelInfo>;

export default meta;
type Story = StoryObj<typeof meta>;

function Wall({ items }: { items: ChannelInfoProps[] }) {
  return (
    <div className="tf-guide">
      <div className="tf-guide-frame">
        {items.map(item => (
          <div className="tf-guide-row" key={`${item.number ?? 'x'}-${item.name}`}>
            <ChannelInfo {...item} />
            <div className="tf-guide-track" />
          </div>
        ))}
      </div>
    </div>
  );
}

export const Default: Story = {};

export const Numbered: Story = {
  args: { number: 7, name: 'Movies' },
};

export const LongName: Story = {
  args: { number: 24, name: 'A Very Long Channel Name That Ellipsises' },
};

export const NoNumber: Story = {
  args: { number: undefined, name: 'Unnumbered Channel' },
};

export const Current: Story = {
  render: () => (
    <Wall
      items={[
        { number: 101, name: 'BBC One', logoUrl: wideLogo, showName: false, current: true },
        { number: 103, name: 'ITV1', logoUrl: newsLogo, showName: false },
        { number: 104, name: 'Channel 4', logoUrl: tallLogo, showName: false },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'The one currently playing/tuned channel fills with the primary accent and opposite text; other channels stay on panel surfaces. The logo sits on an inverse pill so it stays legible.' } },
  },
};

export const TextOnly: Story = {
  render: () => (
    <Wall
      items={[
        { number: 101, name: 'BBC One' },
        { number: 103, name: 'ITV1' },
        { number: 104, name: 'Channel 4' },
        { number: 105, name: 'Sky Atlantic' },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Text fallback when no logo asset exists: number left, name in the centred brand area.' } },
  },
};

export const LogoOnly: Story = {
  render: () => (
    <Wall
      items={[
        { number: 101, name: 'BBC One', logoUrl: wideLogo, showName: false },
        { number: 103, name: 'ITV1', logoUrl: newsLogo, showName: false },
        { number: 104, name: 'Channel 4', logoUrl: tallLogo, showName: false },
        { number: 105, name: 'Sky Atlantic', logoUrl: squareLogo, showName: false },
        { number: 107, name: 'Film4', logoUrl: film4Logo, showName: false },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Logo-only channel cells matching streaming-guide examples: left-aligned tabular number, larger centred logo, no visible name text. Wide, tall, and square logos keep their aspect ratio; names remain in the accessibility tree.' } },
  },
};

export const LogosOnly: Story = {
  render: () => (
    <Wall
      items={[
        { name: 'BBC One', logoUrl: wideLogo, showName: false },
        { name: 'Channel 4', logoUrl: tallLogo, showName: false },
        { name: 'Sky Atlantic', logoUrl: squareLogo, showName: false },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Channel info with just logos when the data has no numbers: each logo is centred in the brand area.' } },
  },
};

export const WithLogos: Story = {
  render: () => (
    <Wall
      items={[
        { number: 101, name: 'BBC One', logoUrl: wideLogo, showName: true },
        { number: 104, name: 'Channel 4', logoUrl: tallLogo, showName: true },
        { number: 105, name: 'Sky Atlantic', logoUrl: squareLogo, showName: true },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Optional hybrid: logo plus visible name text via `showName`, useful when a logo is unfamiliar and the name needs to stay on screen.' } },
  },
};

export const Hundreds: Story = {
  render: () => (
    <Wall
      items={[
        { number: 101, name: 'BBC One', logoUrl: wideLogo, showName: false },
        { number: 205, name: 'Sky Atlantic', logoUrl: squareLogo, showName: false },
        { number: 1001, name: 'Channel 4 +1', logoUrl: tallLogo, showName: false },
        { number: 9999, name: 'Long Number Channel', showName: false },
      ]}
    />
  ),
  parameters: {
    docs: { description: { story: 'Channel numbers in the hundreds and thousands get a left-aligned tabular slot so rows align; the logo stays centred and names remain accessible.' } },
  },
};