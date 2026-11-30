---
'@lar-works/design-system': patch
---

A section title keeps its width and its actions wrap under it on narrow screens. `ColumnChart` stacks its caption over
its readout below 28rem, cuts each off cleanly, and rounds its scale up to a round top with `formatAxis` and
`niceMaximum`. `RankedList`'s compact rows show their muted line only when it fits whole, a featured row's value
centres on its title, and share bars hide when every row ties.
