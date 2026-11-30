import type { Meta, StoryObj } from '@storybook/react-vite';

import { Text } from '../typography/Typography';
import { Card } from './Card';
import { ColumnChart } from './ColumnChart';
import { MetricOverview } from './MetricOverview';
import { MeterLegend, StackedMeter } from './StackedMeter';

const DAY = 86_400_000;
const start = Date.UTC(2026, 10, 24);
const date = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const segments = [
    { id: 'movies', label: 'Movies', series: 1, value: 0.18 },
    { id: 'episodes', label: 'Episodes', series: 2, value: 0.08 },
    { id: 'songs', label: 'Songs', series: 3, value: 0.74 },
] as const;

const meta = {
    title: 'Display/MetricOverview',
    component: MetricOverview,
    args: {
        figures: (
            <div className="flex flex-col gap-3">
                <Text variant="metric">5 h 3 min</Text>
                <Text variant="caption" tone="muted">
                    125 plays · 1 person
                </Text>
                <StackedMeter size="sm" label="Time played by media type" segments={segments} />
                <MeterLegend label="Media types" items={segments} />
            </div>
        ),
        chart: (
            <ColumnChart
                label="Time played · Per day"
                bars={[0, 0, 0, 0, 40, 252, 11].map((value, index) => ({ start: start + index * DAY, value }))}
                formatValue={(value) => `${value} min`}
                formatTime={(timestamp) => date.format(timestamp)}
                timeLabel="Date"
                keyboardHint="Use the arrow keys to read each day"
                summary="Busiest: Nov 29 · 252 min"
            />
        ),
    },
    decorators: [
        (Story) => (
            <Card>
                <Story />
            </Card>
        ),
    ],
} satisfies Meta<typeof MetricOverview>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
