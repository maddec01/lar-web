import type { Meta, StoryObj } from '@storybook/react-vite';

import { RankedList } from './RankedList';

/** A cover's place: apps pass their artwork image. */
function Cover({ hue }: { hue: number }) {
    return <div className="aspect-square w-full" style={{ background: `oklch(0.55 0.08 ${hue})` }} />;
}

const rows = [
    { id: '1', title: 'Ultimate', subtitle: 'Prince · 16 plays', value: '1 h 4 min', amount: 64, href: '#ultimate' },
    {
        id: '2',
        title: 'Hybrid Theory',
        subtitle: 'Linkin Park · 18 plays',
        value: '55 min',
        amount: 55,
        href: '#hybrid',
    },
    { id: '3', title: 'Autobahn', subtitle: 'Kraftwerk · 5 plays', value: '34 min', amount: 34 },
    { id: '4', title: 'Best Ballads', subtitle: 'Prince · 3 plays', value: '13 min', amount: 13, href: '#ballads' },
].map((row, index) => ({ ...row, artwork: <Cover hue={index * 70} /> }));

const meta = {
    title: 'Display/RankedList',
    component: RankedList,
    args: { label: 'Top albums', rows, aspect: 'square' },
    decorators: [
        (Story) => (
            <div className="max-w-sm">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof RankedList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Covers; a row whose item is gone (Autobahn) has no link. */
export const Default: Story = {};

export const Posters: Story = {
    args: {
        label: 'Top movies',
        aspect: 'poster',
        rows: rows.map((row, index) => ({
            ...row,
            title: ['Verity', '1917', 'Alien: Romulus', 'The Matrix'][index] ?? row.title,
            subtitle: undefined,
            artwork: <div className="aspect-[2/3] w-full" style={{ background: `oklch(0.5 0.06 ${index * 80})` }} />,
        })),
    },
};

/** People, without artwork. */
export const WithoutArtwork: Story = {
    args: {
        label: 'Users',
        aspect: undefined,
        rows: [
            { id: 'a', title: 'Marta Ventura', subtitle: '24 plays', value: '4 h 4 min', amount: 244 },
            { id: 'b', title: 'Tomás Reis', subtitle: '13 plays', value: '2 h 39 min', amount: 159 },
        ],
    },
};

/** The first row leads with a large cover; the rest are one line each. */
export const FeaturedCompact: Story = { args: { featured: true, density: 'compact' } };

/** People in circles. */
export const Circles: Story = { args: { label: 'Top artists', aspect: 'circle', featured: true, density: 'compact' } };
