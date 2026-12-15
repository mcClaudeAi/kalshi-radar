# Edge search, daily, 2026-12-15 03:54 UTC

75,211 markets, 2026-09-15 to 2026-12-13. Picked on the first 60 days, judged on the last 30 (from 2026-11-14). 840 rules tried.

Reference rule: Claude's pick at the trade check: 90¢ to under 95¢, cushion 1.2+, dip above -2, straightness under 0.7; later buys at cushion 1.75+, margin 0.2, crowd rule on

- Last 7 days: 145 trades, won 95.2% at 92.5c (edge +2.7), $9.58 a day at $20, 57% green days
- Last 30 days: 727 trades, won 94.5% at 92.3c (edge +2.2), $8.49 a day at $20, 57% green days
- Last 90 days: 2482 trades, won 95.0% at 92.3c (edge +2.7), $12.56 a day at $20, 68% green days

## Found

- **Better than the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 1448 trades, won 94.6%, $20.01 a day, 73% green (p 0.018).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 816 trades, won 94.7%, $12.5 a day, 67% green (p 0.022).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 716 trades, won 94.6%, $10.31 a day, 70% green (p 0.046).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.7; later buys at cushion 1.5+, margin 0, crowd rule on. Holdout: 595 trades, won 96.3%, $10.21 a day, 70% green (p 0.018).
- **New, alongside the reference** (can run as a Labs line): Claude's pick at the trade check: 90¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on. Holdout: 512 trades, won 96.5%, $9.46 a day, 70% green (p 0.018).

## Closest that did not pass

- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -1.5, straightness under 0.7; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -1.5, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -2, straightness under 0.5; later buys at cushion 1.5+, margin 0.2, crowd rule on: holdout result could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 95¢, cushion 1+, dip above -1.5, straightness under 0.5; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.06).
- Claude's pick at the trade check: 88¢ to under 97¢, cushion 1+, dip above -2, straightness under 0.5; later buys at cushion 1.5+, margin 0, crowd rule on: holdout result could be luck (p 0.06).
