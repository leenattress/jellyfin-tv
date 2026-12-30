import type { Meta, StoryObj } from '@storybook/react-vite';
import posterUrl from '../../media/posters/49041.jpg';
import backdropUrl from '../../media/posters/49041-backdrop.jpg';
import { FocusedProgramme, type FocusedProgrammeProps } from './FocusedProgramme.js';

const meta = {
  title: 'Organisms/FocusedProgramme',
  component: FocusedProgramme,
  args: {
    channelNumber: 1,
    channelName: 'Sci-Fi',
    title: 'Severance',
    state: 'scheduled',
    phase: 'now',
    startMs: Date.UTC(2026, 11, 30, 20, 30),
    endMs: Date.UTC(2026, 11, 30, 21, 15),
    description: 'Mark Scout leads a team at Lumon Industries, whose employees have undergone a severance procedure.',
    artworkSrc: posterUrl,
    artworkAspect: 'poster',
    artworkSize: 'md',
    year: 2022,
    rating: '7.7',
    episodeCode: 'S1 E1',
    genre: 'Science-Fiction',
    runtime: '45m',
    locale: 'en-GB',
    timeZone: 'Europe/London',
  },
} satisfies Meta<typeof FocusedProgramme>;

export default meta;
type Story = StoryObj<typeof meta>;

function Variant(props: FocusedProgrammeProps) {
  return <FocusedProgramme {...props} />;
}

export const OnNow: Story = {};

export const Upcoming: Story = {
  args: {
    phase: 'future',
    startMs: Date.UTC(2026, 11, 30, 21, 15),
    endMs: Date.UTC(2026, 11, 30, 22, 0),
  },
};

export const Ended: Story = {
  args: {
    phase: 'past',
    startMs: Date.UTC(2026, 11, 30, 19, 30),
    endMs: Date.UTC(2026, 11, 30, 20, 15),
  },
};

export const Locked: Story = {
  args: {
    title: 'Late night premiere',
    phase: 'future',
    locked: true,
    rating: '18',
  },
};

export const OffAir: Story = {
  args: {
    channelNumber: 4,
    channelName: 'Horror',
    title: undefined,
    state: 'off-air',
    artworkSrc: undefined,
    phase: undefined,
    description: undefined,
    year: undefined,
    rating: undefined,
    episodeCode: undefined,
    genre: undefined,
    runtime: undefined,
    startMs: Date.UTC(2026, 11, 30, 21, 0),
    endMs: Date.UTC(2026, 11, 30, 21, 30),
  },
};

export const NoData: Story = {
  args: {
    channelNumber: 6,
    channelName: 'No EPG',
    title: undefined,
    state: 'no-data',
    artworkSrc: undefined,
    phase: undefined,
    description: undefined,
    year: undefined,
    rating: undefined,
    episodeCode: undefined,
    genre: undefined,
    runtime: undefined,
    startMs: Date.UTC(2026, 11, 30, 20, 0),
    endMs: Date.UTC(2026, 11, 30, 23, 0),
  },
};

export const MissingMetadata: Story = {
  args: {
    channelNumber: undefined,
    channelName: 'Drama',
    title: 'Untitled episode without guide metadata',
    phase: 'future',
    description: undefined,
    artworkSrc: undefined,
    year: undefined,
    rating: undefined,
    episodeCode: undefined,
    genre: undefined,
    runtime: undefined,
  },
  parameters: {
    docs: { description: { story: 'Missing fields are omitted rather than invented; only the known identity and timing render (docs/21).' } },
  },
};

export const BannerArtwork: Story = {
  args: {
    artworkSrc: backdropUrl,
    artworkAspect: 'banner',
    artworkSize: 'md',
  },
  parameters: {
    docs: { description: { story: 'Same focused-programme organism with `artworkAspect="banner"`: a 16:9 landscape still sits in a wider box instead of cropping a poster.' } },
  },
};

export const ArtworkSizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'calc(var(--cadence, var(--tf-cadence, 4px)) * 5)' }}>
      <Variant title="Small poster" artworkSrc={posterUrl} artworkAspect="poster" artworkSize="sm" channelNumber={1} channelName="BBC One" phase="now" description="Small poster artwork." />
      <Variant title="Medium poster" artworkSrc={posterUrl} artworkAspect="poster" artworkSize="md" channelNumber={1} channelName="BBC One" phase="now" description="Default poster artwork." />
      <Variant title="Large banner" artworkSrc={backdropUrl} artworkAspect="banner" artworkSize="lg" channelNumber={1} channelName="BBC One" phase="now" description="Large horizontal banner artwork." />
    </div>
  ),
  parameters: {
    docs: { description: { story: 'Artwork size options: `sm` (24 cadence poster / 40 banner), `md` default (32 / 56), and `lg` (40 / 72).' } },
  },
};

export const RepairedOverlap: Story = {
  args: {
    title: 'Contradictory Overlap',
    phase: 'future',
    dataQualityNote: 'Schedule overlap trimmed',
  },
};

export const NoArtwork: Story = {
  args: {
    artworkSrc: undefined,
  },
};

export const NoFocus: Story = {
  render: () => <Variant channelNumber={undefined} channelName={undefined} title={undefined} state="scheduled" phase="future" description={undefined} artworkSrc={undefined} year={undefined} rating={undefined} episodeCode={undefined} genre={undefined} runtime={undefined} />,
  args: {
    artworkSrc: undefined,
  },
};