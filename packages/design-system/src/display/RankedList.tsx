import type { ReactNode } from 'react';

import { LinkBoxBase, LinkOverlayBase } from '../typography/Link';
import { Text, TextBase } from '../typography/Typography';

export interface RankedListRow {
    /** The row's key in the list. */
    id: string;
    /** What the reader recognises it by. */
    title: string;
    /** A muted line under the title, such as the artist and another measure. */
    subtitle?: string;
    /** The ranked measure, formatted, such as "1 h 4 min". */
    value: string;
    /** The ranked measure as a number: the row's hairline shows its share of the first row's. */
    amount: number;
    /** A cover, poster or portrait before the title, such as an app's artwork image filling its frame; decorative, the
     *  title names it. */
    artwork?: ReactNode;
    /** Its page: the whole row links there. */
    href?: string;
}

type Aspect = 'poster' | 'square' | 'circle';

interface RankedListProps {
    /** Names the list for screen readers, such as "Top albums". */
    label: string;
    /** The rows, the first ranked first. */
    rows: readonly RankedListRow[];
    /** The artwork frame: `poster` (2:3, for films and shows), `square` (for covers) or `circle` (for people); none
     *  leaves it out. */
    aspect?: Aspect;
    /** The first row leads: a large frame, its title over two lines and its measure larger, parted from the rest by a
     *  hairline. */
    featured?: boolean;
    /** `comfortable` (the default) rows are a title over a muted line with a hairline of the row's share of the first
     *  row's measure, left out when every row ties; `compact` rows are one line, the muted line after the title only
     *  when it fits whole, without a hairline. */
    density?: 'comfortable' | 'compact';
    /** Called with a row's `href` on a plain left click, for the app's router. */
    onNavigate?: (href: string) => void;
}

/** Each frame's width by aspect and row size; a poster is 2:3, a square and a circle 1:1. */
const frames: Record<'lead' | 'comfortable' | 'compact', Record<Aspect, string>> = {
    lead: { poster: 'w-16', square: 'w-20', circle: 'w-20 rounded-full' },
    comfortable: { poster: 'w-7', square: 'w-10', circle: 'w-10 rounded-full' },
    compact: { poster: 'w-5', square: 'w-7', circle: 'w-7 rounded-full' },
};

/** A row's share of the first row's measure, in percent: at least a sliver when it has any, never past the whole (a
 *  row can briefly outrank the first while a re-ranked list loads). */
function share(amount: number, first: number): number {
    return amount > 0 && first > 0 ? Math.min(100, Math.max(2, (amount / first) * 100)) : 0;
}

function Frame({ aspect, size, children }: { aspect: Aspect; size: keyof typeof frames; children: ReactNode }) {
    return (
        <span
            aria-hidden="true"
            className={`ring-line shrink-0 overflow-hidden ring-1 ring-inset ${aspect === 'circle' ? '' : size === 'lead' ? 'rounded-md' : 'rounded-sm'} ${frames[size][aspect]} [&>*]:rounded-[inherit]`}
        >
            {children}
        </span>
    );
}

function Title({ row, onNavigate, lines }: { row: RankedListRow; onNavigate?: (href: string) => void; lines?: 2 }) {
    const content = row.href ? (
        <LinkOverlayBase href={row.href} onNavigate={onNavigate} className="rounded-lg">
            {row.title}
        </LinkOverlayBase>
    ) : (
        row.title
    );

    return lines === 2 ? (
        <span title={row.title} className="text-fg line-clamp-2 min-w-0 text-sm leading-5 font-semibold">
            {content}
        </span>
    ) : (
        <Text as="span" variant="label" truncate title={row.title}>
            {content}
        </Text>
    );
}

const lift = 'hover:bg-fill-hover focus-within:bg-fill-hover transition-colors motion-reduce:transition-none';

/** A ranked list, such as a dashboard's top albums. Each row is its rank, an optional cover, its title and the ranked
 *  measure at its end: `comfortable` rows add a muted line and a hairline of the row's share of the first row's
 *  measure in the first series colour; `compact` rows keep to one line. A `featured` list's first row leads with a
 *  large cover. A row with a page links there as a whole, its fill lifting under the pointer and with focus. */
export function RankedList({
    label,
    rows,
    aspect,
    featured = false,
    density = 'comfortable',
    onNavigate,
}: RankedListProps) {
    const first = rows[0]?.amount ?? 0;
    // When every row has the same measure, full bars on each say nothing; they show only when rows differ.
    const bars = rows.some((row) => row.amount !== first);

    return (
        <ol aria-label={label} data-slot="ranked-list" className="-mx-row-inset flex min-w-0 flex-col">
            {rows.map((row, index) => {
                const rank = (
                    <Text as="span" variant="caption" tone="muted" numeric>
                        <span className="inline-block w-4 text-end">{index + 1}</span>
                    </Text>
                );

                if (featured && index === 0)
                    return (
                        <li
                            key={row.id}
                            className={`min-w-0 ${rows.length > 1 ? 'border-line mb-1 border-b pb-2' : ''}`}
                        >
                            <LinkBoxBase
                                className={`px-row-inset flex min-w-0 items-center gap-3 rounded-lg py-2 ${row.href ? lift : ''}`}
                            >
                                {aspect ? (
                                    <Frame aspect={aspect} size="lead">
                                        {row.artwork}
                                    </Frame>
                                ) : null}
                                <span className="flex min-w-0 flex-1 flex-col gap-1">
                                    <Text as="span" variant="overline" tone="muted" numeric>
                                        #{index + 1}
                                    </Text>
                                    <Title row={row} onNavigate={onNavigate} lines={2} />
                                    {row.subtitle ? (
                                        <Text as="span" variant="caption" tone="muted" truncate title={row.subtitle}>
                                            {row.subtitle}
                                        </Text>
                                    ) : null}
                                </span>
                                <span className="text-fg shrink-0 self-center text-base leading-6 font-semibold tabular-nums">
                                    {row.value}
                                </span>
                            </LinkBoxBase>
                        </li>
                    );

                if (density === 'compact')
                    return (
                        <li key={row.id} className="min-w-0">
                            <LinkBoxBase
                                className={`px-row-inset flex min-h-9 min-w-0 items-center gap-2.5 rounded-lg py-1 ${row.href ? lift : ''}`}
                            >
                                {rank}
                                {aspect ? (
                                    <Frame aspect={aspect} size="compact">
                                        {row.artwork}
                                    </Frame>
                                ) : null}
                                {/* The title keeps its width while the muted line takes what's left, each cut off
                                    with an ellipsis rather than running under the value. */}
                                {/* One line: the title keeps its width, and a muted line that doesn't fit whole
                                    beside it wraps out of sight rather than being cut. */}
                                <span className="flex h-5 min-w-0 flex-1 flex-wrap items-baseline gap-x-1.5 overflow-hidden">
                                    <TextBase
                                        as="span"
                                        variant="label"
                                        className="block max-w-full shrink-0 truncate"
                                        title={row.title}
                                    >
                                        {row.href ? (
                                            <LinkOverlayBase
                                                href={row.href}
                                                onNavigate={onNavigate}
                                                className="rounded-lg"
                                            >
                                                {row.title}
                                            </LinkOverlayBase>
                                        ) : (
                                            row.title
                                        )}
                                    </TextBase>
                                    {row.subtitle ? (
                                        <TextBase
                                            as="span"
                                            variant="caption"
                                            tone="muted"
                                            className="hidden shrink-0 whitespace-nowrap sm:block"
                                        >
                                            {row.subtitle}
                                        </TextBase>
                                    ) : null}
                                </span>
                                <Text as="span" variant="caption" numeric nowrap>
                                    {row.value}
                                </Text>
                            </LinkBoxBase>
                        </li>
                    );

                return (
                    <li key={row.id} className="min-w-0">
                        <LinkBoxBase
                            className={`px-row-inset flex min-w-0 items-center gap-2.5 rounded-lg py-1.5 ${row.href ? lift : ''}`}
                        >
                            {rank}
                            {aspect ? (
                                <Frame aspect={aspect} size="comfortable">
                                    {row.artwork}
                                </Frame>
                            ) : null}
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="flex min-w-0 items-baseline justify-between gap-2">
                                    <Title row={row} onNavigate={onNavigate} />
                                    <Text as="span" variant="caption" numeric nowrap>
                                        {row.value}
                                    </Text>
                                </span>
                                {row.subtitle ? (
                                    <Text as="span" variant="caption" tone="muted" truncate title={row.subtitle}>
                                        {row.subtitle}
                                    </Text>
                                ) : null}
                                {bars ? (
                                    <span
                                        aria-hidden="true"
                                        className="bg-track mt-0.5 h-0.5 w-full overflow-hidden rounded-full"
                                    >
                                        <span
                                            className="bg-series-1 block h-full rounded-full"
                                            style={{ width: `${share(row.amount, first)}%` }}
                                        />
                                    </span>
                                ) : null}
                            </span>
                        </LinkBoxBase>
                    </li>
                );
            })}
        </ol>
    );
}
