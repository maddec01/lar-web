import { type KeyboardEvent, type PointerEvent, useId, useState } from 'react';

import { Text } from '../typography/Typography';

/** One column: when its bucket starts and its value. */
export interface ColumnChartBar {
    /** When the bucket starts, in milliseconds since the epoch. */
    start: number;
    value: number;
}

interface ColumnChartProps {
    /** Names the chart, such as "Time played · Per day". */
    label: string;
    /** The buckets, oldest first. */
    bars: readonly ColumnChartBar[];
    formatValue: (value: number) => string;
    formatTime: (timestamp: number) => string;
    /** Heads the readings table's time column. */
    timeLabel: string;
    /** Tells keyboard users how to read each column, such as "Use the arrow keys to read each day". */
    keyboardHint: string;
    /** What the readout says before a column is read, such as the busiest day. */
    summary: string;
}

/** Past this many columns they part by a hairline rather than 2px, so a year of weeks still fits a phone. */
const DENSE = 31;

/** One measure over a period as columns, such as time played per day, from a shared baseline: the first series
 *  colour, 4px rounded tops, and a stub on the baseline for a bucket with nothing. The peak's value marks the top of
 *  the scale. The readout above names the column under the pointer or a finger, or the keyboard's (arrow keys, Home,
 *  End; Escape lets go), whose whole column is washed so even an empty bucket shows it is read; a hidden table reads
 *  every bucket to screen readers. */
export function ColumnChart({
    label,
    bars,
    formatValue,
    formatTime,
    timeLabel,
    keyboardHint,
    summary,
}: ColumnChartProps) {
    const [hovered, setHovered] = useState<number | null>(null);
    const readoutId = useId();
    const last = bars.length - 1;
    // A reading past the end, after the bars shrank to a shorter period, reads nothing.
    const active = hovered !== null && hovered <= last ? hovered : null;
    const current = active === null ? undefined : bars[active];
    const peak = Math.max(0, ...bars.map((bar) => bar.value));

    function step(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key === 'Escape') {
            setHovered(null);

            return;
        }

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
        setHovered(next);
    }

    function trackPointer(event: PointerEvent<HTMLDivElement>) {
        const bounds = event.currentTarget.getBoundingClientRect();

        if (bounds.width <= 0 || bars.length === 0) return;

        const index = Math.floor(((event.clientX - bounds.left) / bounds.width) * bars.length);

        setHovered(Math.min(last, Math.max(0, index)));
    }

    return (
        <figure data-slot="column-chart" className="flex min-w-0 flex-col gap-2">
            <figcaption className="flex min-h-4 min-w-0 items-baseline justify-between gap-3">
                <Text as="span" variant="caption" tone="muted" truncate>
                    {label}
                </Text>
                {/* The column being read, or the period's summary; announced as it changes. */}
                <span id={readoutId} aria-live="polite" className="min-w-0">
                    <Text as="span" variant="caption" numeric truncate>
                        {current ? `${formatTime(current.start)} · ${formatValue(current.value)}` : summary}
                    </Text>
                </span>
            </figcaption>
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-2">
                {/* The plot takes focus: the arrow keys, Home and End walk the columns, read out as they change. */}
                <div
                    tabIndex={0}
                    role="group"
                    aria-label={label}
                    aria-describedby={readoutId}
                    aria-description={keyboardHint}
                    onKeyDown={step}
                    onFocus={() => setHovered((reading) => reading ?? last)}
                    onBlur={() => setHovered(null)}
                    onPointerMove={trackPointer}
                    onPointerDown={trackPointer}
                    onPointerLeave={() => setHovered(null)}
                    className={`focus-ring border-line flex h-24 min-w-0 touch-pan-y items-end rounded-sm border-b ${
                        bars.length > DENSE ? 'gap-px' : 'gap-0.5'
                    }`}
                >
                    {bars.map((bar, index) => (
                        <div
                            key={bar.start}
                            aria-hidden="true"
                            className={`flex h-full min-w-0 flex-1 items-end justify-center rounded-t-[4px] ${
                                active === index ? 'bg-fill-hover' : ''
                            }`}
                        >
                            <div
                                className={`w-full max-w-12 rounded-t-[4px] transition-opacity motion-reduce:transition-none ${
                                    bar.value > 0 ? 'bg-series-1' : 'bg-track'
                                } ${active !== null && active !== index ? 'opacity-45' : ''}`}
                                style={{
                                    height:
                                        bar.value > 0 && peak > 0 ? `max(3px, ${(bar.value / peak) * 100}%)` : '2px',
                                }}
                            />
                        </div>
                    ))}
                </div>
                {/* The scale: the peak at the top, zero at the baseline. */}
                <div
                    aria-hidden="true"
                    className="text-fg-muted text-2xs flex h-24 flex-col justify-between tabular-nums"
                >
                    <span className="leading-3.5">{peak > 0 ? formatValue(peak) : ''}</span>
                    <span className="leading-3.5">{formatValue(0)}</span>
                </div>
                <div
                    aria-hidden="true"
                    className={`col-start-1 mt-2 flex gap-3 ${bars.length > 1 ? 'justify-between' : 'justify-center'}`}
                >
                    {bars[0] ? (
                        <Text as="span" variant="caption" tone="muted" numeric>
                            {formatTime(bars[0].start)}
                        </Text>
                    ) : null}
                    {last > 0 && bars[last] ? (
                        <Text as="span" variant="caption" tone="muted" numeric>
                            {formatTime(bars[last].start)}
                        </Text>
                    ) : null}
                </div>
            </div>
            {/* A table ignores sr-only's 1px box and overflow, so it hides inside a block that honours them; on its own
                its rows would still lay out and stretch the page's scroll height. */}
            <div className="sr-only">
                <table>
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
            </div>
        </figure>
    );
}
