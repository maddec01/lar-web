import type { ReactNode } from 'react';

/** A period at a glance, such as what was played this week: its headline figures beside a chart of it, side by side
 *  from md (the figures 15 to 20rem wide) and stacked below. Put it in a Card. */
export function MetricOverview({
    figures,
    chart,
    divided = false,
}: {
    /** Parts the figures from the chart by a hairline: a rule beside them from md, under them below. */
    divided?: boolean;
    /** The headline figures, such as a DeviceUsage-style total with its split and legend. */
    figures: ReactNode;
    /** The chart of the period, such as a ColumnChart. */
    chart: ReactNode;
}) {
    return (
        <div
            data-slot="metric-overview"
            className="grid min-w-0 gap-x-8 gap-y-5 md:grid-cols-[minmax(15rem,20rem)_minmax(0,1fr)]"
        >
            <div
                className={`min-w-0 ${divided ? 'border-line border-b pb-5 md:border-e md:border-b-0 md:pe-8 md:pb-0' : ''}`}
            >
                {figures}
            </div>
            <div className="min-w-0">{chart}</div>
        </div>
    );
}
