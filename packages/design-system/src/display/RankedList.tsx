import type { ReactNode } from 'react';

import { LinkBoxBase, LinkOverlayBase } from '../typography/Link';
import { Text } from '../typography/Typography';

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
    /** A small cover or poster before the title, such as an app's artwork image; decorative, the title names it. */
    artwork?: ReactNode;
    /** Its page: the whole row links there. */
    href?: string;
}

interface RankedListProps {
    /** Names the list for screen readers, such as "Top albums". */
    label: string;
    /** The rows, the first ranked first. */
    rows: readonly RankedListRow[];
    /** The artwork frame: `poster` (28px wide, for films and shows) or `square` (40px, for covers and people); none
     *  leaves it out. */
    aspect?: 'poster' | 'square';
    /** Called with a row's `href` on a plain left click, for the app's router. */
    onNavigate?: (href: string) => void;
}

/** A dense ranked list, such as a dashboard's top albums: each row its rank, an optional cover, its title over a
 *  muted line, the ranked measure at its end and a hairline bar of its share of the first row's measure in the first
 *  series colour. A row with a page links there as a whole, its fill lifting under the pointer and with focus. */
/** A row's share of the first row's measure, in percent: at least a sliver when it has any, never past the whole (a
 *  row can briefly outrank the first while a re-ranked list loads). */
function share(amount: number, first: number): number {
    return amount > 0 && first > 0 ? Math.min(100, Math.max(2, (amount / first) * 100)) : 0;
}

export function RankedList({ label, rows, aspect, onNavigate }: RankedListProps) {
    const first = rows[0]?.amount ?? 0;

    return (
        <ol aria-label={label} data-slot="ranked-list" className="-mx-row-inset flex min-w-0 flex-col">
            {rows.map((row, index) => (
                <li key={row.id} className="min-w-0">
                    <LinkBoxBase
                        className={`px-row-inset flex min-w-0 items-center gap-2.5 rounded-lg py-1.5 ${
                            row.href
                                ? 'hover:bg-fill-hover focus-within:bg-fill-hover transition-colors motion-reduce:transition-none'
                                : ''
                        }`}
                    >
                        <Text as="span" variant="caption" tone="muted" numeric>
                            <span className="inline-block w-4 text-end">{index + 1}</span>
                        </Text>
                        {aspect ? (
                            <span
                                aria-hidden="true"
                                className={`shrink-0 overflow-hidden rounded-sm ${aspect === 'poster' ? 'w-7' : 'w-10'}`}
                            >
                                {row.artwork}
                            </span>
                        ) : null}
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="flex min-w-0 items-baseline justify-between gap-2">
                                <Text as="span" variant="label" truncate title={row.title}>
                                    {row.href ? (
                                        <LinkOverlayBase href={row.href} onNavigate={onNavigate} className="rounded-lg">
                                            {row.title}
                                        </LinkOverlayBase>
                                    ) : (
                                        row.title
                                    )}
                                </Text>
                                <Text as="span" variant="caption" numeric nowrap>
                                    {row.value}
                                </Text>
                            </span>
                            {row.subtitle ? (
                                <Text as="span" variant="caption" tone="muted" truncate title={row.subtitle}>
                                    {row.subtitle}
                                </Text>
                            ) : null}
                            <span
                                aria-hidden="true"
                                className="bg-track mt-0.5 h-0.5 w-full overflow-hidden rounded-full"
                            >
                                <span
                                    className="bg-series-1 block h-full rounded-full"
                                    style={{ width: `${share(row.amount, first)}%` }}
                                />
                            </span>
                        </span>
                    </LinkBoxBase>
                </li>
            ))}
        </ol>
    );
}
