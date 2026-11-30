import { type KeyboardEvent, useState } from 'react';

import { Text } from '../typography/Typography';

/** One column: when its bucket starts and its value. */
export interface ColumnChartBar {
    /** When the bucket starts, in milliseconds since the epoch. */
    start: number;
    value: number;
}

interface ColumnChartProps {
    /** Names the chart, such as "Time played per day". */
    label: string;
    /** The buckets, oldest first. */
    bars: readonly ColumnChartBar[];
    formatValue: (value: number) => string;
    formatTime: (timestamp: number) => string;
    /** Heads the readings table's time column. */
    timeLabel: string;
    /** Tells keyboard users how to read each bar. */
    keyboardHint: string;
    /** What the readout says before a bar is pointed at, such as the busiest day. */
    summary: string;
}

/** One measure over a period as columns, such as time played per day from a shared baseline: the series' colour, 4px rounded tops, a 2px gap
 *  between columns, and a stub on the baseline for a bucket with nothing. The readout above names the bar under the
 *  pointer or the keyboard (arrow keys, Home and End), and a hidden table reads every bucket to screen readers. */
export function ColumnChart({
    label,
    bars,
    formatValue,
    formatTime,
    timeLabel,
    keyboardHint,
    summary,
}: ColumnChartProps) {
    const [active, setActive] = useState<number>();
    const peak = Math.max(0, ...bars.map((bar) => bar.value));
    const current = active === undefined ? undefined : bars[active];
    const last = bars.length - 1;

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const from = active ?? last;
        const next =
            event.key === 'ArrowLeft'
                ? Math.max(0, from - 1)
                : event.key === 'ArrowRight'
                  ? Math.min(last, from + 1)
                  : event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? last
                      : undefined;

        if (next === undefined) return;

        event.preventDefault();
        setActive(next);
    }

    return (
        <figure data-slot="column-chart" className="flex min-w-0 flex-col gap-2">
            <figcaption className="flex min-h-4 min-w-0 items-baseline justify-between gap-3">
                <Text as="span" variant="caption" tone="muted" truncate>
                    {label}
                </Text>
                {/* The bar being read, or the period's summary; announced as it changes. */}
                <Text as="span" variant="caption" numeric truncate aria-live="polite">
                    {current ? `${formatTime(current.start)} · ${formatValue(current.value)}` : summary}
                </Text>
            </figcaption>
            <div
                role="img"
                aria-label={`${label}. ${keyboardHint}`}
                tabIndex={0}
                onKeyDown={onKeyDown}
                onBlur={() => setActive(undefined)}
                onPointerLeave={() => setActive(undefined)}
                className="border-line focus-visible:outline-focus flex h-24 min-w-0 items-end gap-0.5 border-b outline-offset-4 focus-visible:outline-2"
            >
                {bars.map((bar, index) => (
                    <div
                        key={bar.start}
                        aria-hidden="true"
                        onPointerEnter={() => setActive(index)}
                        // The whole column's height answers the pointer, not only the bar.
                        className="flex h-full min-w-0 flex-1 items-end justify-center"
                    >
                        <div
                            className={`w-full max-w-12 rounded-t-[4px] transition-opacity ${
                                bar.value > 0 ? 'bg-series-1' : 'bg-track'
                            } ${active !== undefined && active !== index ? 'opacity-45' : ''}`}
                            style={{
                                height: bar.value > 0 && peak > 0 ? `max(3px, ${(bar.value / peak) * 100}%)` : '2px',
                            }}
                        />
                    </div>
                ))}
            </div>
            <div aria-hidden="true" className="flex justify-between gap-3">
                <Text as="span" variant="caption" tone="muted" numeric>
                    {bars[0] ? formatTime(bars[0].start) : null}
                </Text>
                <Text as="span" variant="caption" tone="muted" numeric>
                    {bars[last] ? formatTime(bars[last].start) : null}
                </Text>
            </div>
            <table className="sr-only">
                <caption>{label}</caption>
                <thead>
                    <tr>
                        <th scope="col">{timeLabel}</th>
                        <th scope="col">{label}</th>
                    </tr>
                </thead>
                <tbody>
                    {bars.map((bar) => (
                        <tr key={bar.start}>
                            <th scope="row">{formatTime(bar.start)}</th>
                            <td>{formatValue(bar.value)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </figure>
    );
}
