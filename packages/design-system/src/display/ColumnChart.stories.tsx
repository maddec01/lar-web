import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColumnChart } from './ColumnChart';

const DAY = 86_400_000;
const start = Date.UTC(2026, 10, 24);
const minutes = [0, 12, 48, 30, 251, 90, 0];
const date = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const duration = (value: number) => (value >= 60 ? `${Math.floor(value / 60)} h ${value % 60} min` : `${value} min`);

const meta = {
    title: 'Display/ColumnChart',
    component: ColumnChart,
    args: {
        label: 'Time played · Per day',
        bars: minutes.map((value, index) => ({ start: start + index * DAY, value })),
        formatValue: duration,
        formatTime: (timestamp: number) => date.format(timestamp),
        timeLabel: 'Date',
        keyboardHint: 'Use the arrow keys to read each day',
        summary: 'Busiest: Sat, Nov 28 · 4 h 11 min',
    },
    decorators: [
        (Story) => (
            <div className="max-w-2xl">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof ColumnChart>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A year in weeks: the columns narrow to fit, each still its own. */
export const ManyColumns: Story = {
    args: {
        label: 'Plays · Per week',
        bars: Array.from({ length: 52 }, (_, index) => ({
            start: start + index * 7 * DAY,
            value: Math.round(Math.abs(Math.sin(index / 4)) * 40),
        })),
        formatValue: String,
        summary: 'Busiest: Mar 2 · 40',
    },
};

/** Nothing in the period: every bucket a stub on the baseline. */
export const Empty: Story = {
    args: { bars: minutes.map((_, index) => ({ start: start + index * DAY, value: 0 })), summary: '' },
};

/** One bucket, such as all history that fits in one day: its date centred under it. */
export const SingleColumn: Story = {
    args: { bars: [{ start, value: 42 }], summary: 'Busiest: Tue, Nov 24 · 42 min' },
};

/** Each column stacked by kind, in the series colours, on the taller plot. */
export const Stacked: Story = {
    args: {
        size: 'md',
        formatTick: (timestamp: number) =>
            new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(timestamp),
        bars: minutes.map((value, index) => ({
            start: start + index * DAY,
            value,
            segments: [
                { series: 1, value: Math.round(value * 0.2) },
                { series: 2, value: Math.round(value * 0.1) },
                { series: 3, value: value - Math.round(value * 0.2) - Math.round(value * 0.1) },
            ],
        })),
    },
};
