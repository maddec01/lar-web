import { type KeyboardEvent, type PointerEvent, useId, useState } from 'react';

import { Text, TextBase } from '../typography/Typography';
import type { MeterSeries } from './StackedMeter';

/** One column: when its bucket starts and its value. */
export interface ColumnChartBar {
    /** When the bucket starts, in milliseconds since the epoch. */
    start: number;
    value: number;
    /** The column's parts, stacked from the baseline in this order, each in its series colour; their values add up to
     *  `value`. Without them the column is one block in the first series colour. */
    segments?: readonly { series: MeterSeries; value: number }[];
}

interface ColumnChartProps {
    /** Names the chart, such as "Time played · Per day". */
    label: string;
    /** The buckets, oldest first. */
    bars: readonly ColumnChartBar[];
    formatValue: (value: number) => string;
    formatTime: (timestamp: number) => string;
    /** A column's label on the time axis, shorter than `formatTime`, such as "Tue 24"; the default is `formatTime`. */
    formatTick?: (timestamp: number) => string;
    /** Heads the readings table's time column. */
    timeLabel: string;
    /** Tells keyboard users how to read each column, such as "Use the arrow keys to read each day". */
    keyboardHint: string;
    /** What the readout says before a column is read, such as the busiest day. */
    summary: string;
    /** `sm` (the default) is a 96px plot, `md` a 144px plot for a chart that leads its card. */
    size?: 'sm' | 'md';
    /** Formats the scale's values, shorter than `formatValue`, such as "4 h"; the default is `formatValue`. */
    formatAxis?: (value: number) => string;
    /** The top of the scale for the period's peak, a round value at or above it, such as 4 hours for 3 h 50 min; the
     *  default rounds up to 1, 2 or 5 times a power of ten. */
    niceMaximum?: (peak: number) => number;
}

/** Rounds `peak` up to 1, 2, 2.5 or 5 times a power of ten. */
function niceCeiling(peak: number): number {
    if (peak <= 0) return 0;

    const power = 10 ** Math.floor(Math.log10(peak));

    return ([1, 2, 2.5, 5, 10].find((step) => step * power >= peak) ?? 10) * power;
}

/** Past this many columns they part by a hairline rather than 2px, so a year of weeks still fits a phone. */
const DENSE = 31;

/** Up to this many columns, each has its own label on the time axis; past it, five spread evenly. */
const LABELLED = 14;

const seriesFill: Record<MeterSeries, string> = { 1: 'bg-series-1', 2: 'bg-series-2', 3: 'bg-series-3' };

/** The columns the time axis labels: every one when there are few, else five spread from first to last. */
function tickIndexes(count: number): Set<number> {
    if (count <= LABELLED) return new Set(Array.from({ length: count }, (_, index) => index));

    return new Set(Array.from({ length: 5 }, (_, step) => Math.round((step * (count - 1)) / 4)));
}

/** One measure over a period as columns, such as time played per day, from a shared baseline under faint gridlines at
 *  half and full scale under a round top at or above the peak. A column is one block in the first series colour, or its
 *  parts stacked in their series colours, with 4px rounded tops; a bucket with nothing is a stub on the baseline. The
 *  time axis labels every column up to 14, five evenly past that. The readout above names the column under the
 *  pointer or a finger, or the keyboard's (arrow keys, Home, End; Escape lets go), marked by a guide line while the
 *  others dim; a hidden table reads every bucket to screen readers. */
export function ColumnChart({
    label,
    bars,
    formatValue,
    formatTime,
    formatTick = formatTime,
    timeLabel,
    keyboardHint,
    summary,
    size = 'sm',
    formatAxis = formatValue,
    niceMaximum = niceCeiling,
}: ColumnChartProps) {
    const [hovered, setHovered] = useState<number | null>(null);
    const readoutId = useId();
    const last = bars.length - 1;
    // A reading past the end, after the bars shrank to a shorter period, reads nothing.
    const active = hovered !== null && hovered <= last ? hovered : null;
    const current = active === null ? undefined : bars[active];
    const peak = Math.max(0, ...bars.map((bar) => bar.value));
    // The scale's top: a round value at or above the peak, so gridlines fall on round values.
    const top = peak > 0 ? Math.max(peak, niceMaximum(peak)) : 0;
    const ticks = tickIndexes(bars.length);
    const plotHeight = size === 'md' ? 'h-36' : 'h-24';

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
        <figure data-slot="column-chart" className="@container flex min-w-0 flex-col gap-2">
            {/* The caption and the readout share a line once the chart is 28rem wide, and stack below that, so neither
                is squeezed; each keeps to one line, cut off with an ellipsis. */}
            <figcaption className="flex min-w-0 flex-col gap-0.5 @md:flex-row @md:items-baseline @md:justify-between @md:gap-3">
                <TextBase as="span" variant="caption" tone="muted" className="block min-w-0 shrink-0 truncate">
                    {label}
                </TextBase>
                {/* The column being read, or the period's summary; announced as it changes. */}
                <span id={readoutId} aria-live="polite" className="block min-w-0">
                    <TextBase
                        as="span"
                        variant="caption"
                        tone={current ? 'default' : 'muted'}
                        numeric
                        className="block truncate @md:text-end"
                    >
                        {current ? `${formatTime(current.start)} · ${formatValue(current.value)}` : summary}
                    </TextBase>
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
                    className={`focus-ring relative ${plotHeight} min-w-0 touch-pan-y rounded-sm`}
                >
                    {/* Gridlines at full and half scale, then the firmer baseline: the scale's zero. */}
                    <div aria-hidden="true" className="border-line/60 absolute inset-x-0 top-0 border-t" />
                    <div aria-hidden="true" className="border-line/60 absolute inset-x-0 top-1/2 border-t" />
                    <div aria-hidden="true" className="border-line absolute inset-x-0 bottom-0 border-b" />
                    <div
                        className={`relative flex h-full min-w-0 items-end ${bars.length > DENSE ? 'gap-px' : 'gap-0.5'}`}
                    >
                        {bars.map((bar, index) => (
                            <div
                                key={bar.start}
                                aria-hidden="true"
                                className="relative flex h-full min-w-0 flex-1 items-end justify-center"
                            >
                                {active === index ? (
                                    <span className="bg-line-strong absolute inset-y-0 left-1/2 w-px -translate-x-1/2" />
                                ) : null}
                                <div
                                    className={`relative flex w-full max-w-12 flex-col-reverse overflow-hidden rounded-t-[4px] transition-opacity motion-reduce:transition-none ${
                                        bar.value > 0 ? '' : 'bg-track'
                                    } ${active !== null && active !== index ? 'opacity-45' : ''}`}
                                    style={{
                                        height:
                                            bar.value > 0 && peak > 0
                                                ? `max(3px, ${(bar.value / peak) * 100}%)`
                                                : '2px',
                                    }}
                                >
                                    {bar.value > 0
                                        ? (bar.segments ?? [{ series: 1 as const, value: bar.value }])
                                              .filter((segment) => segment.value > 0)
                                              .map((segment) => (
                                                  <div
                                                      key={segment.series}
                                                      className={`${seriesFill[segment.series]} w-full shrink-0`}
                                                      style={{ height: `${(segment.value / bar.value) * 100}%` }}
                                                  />
                                              ))
                                        : null}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                {/* The scale: the peak at the top, half way, zero at the baseline. */}
                <div
                    aria-hidden="true"
                    className={`text-fg-muted text-2xs flex ${plotHeight} flex-col justify-between tabular-nums`}
                >
                    <span className="-mt-1.5 leading-3.5">{top > 0 ? formatAxis(top) : ''}</span>
                    <span className="leading-3.5">{top > 0 ? formatAxis(top / 2) : ''}</span>
                    <span className="-mb-1.5 leading-3.5">{formatAxis(0)}</span>
                </div>
                <div
                    aria-hidden="true"
                    className={`col-start-1 mt-2 flex min-w-0 ${bars.length > DENSE ? 'gap-px' : 'gap-0.5'}`}
                >
                    {bars.map((bar, index) => (
                        // Past a few columns, the first and last labels keep inside the plot's edges.
                        <span
                            key={bar.start}
                            className={`flex min-w-0 flex-1 overflow-visible ${
                                bars.length > LABELLED && index === 0
                                    ? 'justify-start'
                                    : bars.length > LABELLED && index === last
                                      ? 'justify-end'
                                      : 'justify-center'
                            }`}
                        >
                            {ticks.has(index) ? (
                                <Text
                                    as="span"
                                    variant="caption"
                                    tone={active === index ? 'default' : 'muted'}
                                    numeric
                                    nowrap
                                >
                                    {formatTick(bar.start)}
                                </Text>
                            ) : null}
                        </span>
                    ))}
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
